import { writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { expectAccessible, openPreview, waitForAnimationsToSettle } from './helpers/preview';
import { defineSmokeTests } from './helpers/locale-theme-smoke';

const evidence = '~/.no-mistakes/evidence/01M8XV61FPWMS73M32K2GMJGVH';

test.beforeEach(async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
});

defineSmokeTests(4, 8);

test('finite CSS motion settles while canceled paused and infinite motion do not block axe', async ({ page }) => {
  await openPreview(page, {locale:'en', direction:'ltr', theme:'light'}, '/components/Timeline');
  await waitForAnimationsToSettle(page);
  await page.evaluate(async () => {
    const panel = document.createElement('section');
    panel.id = 'motion-validation';
    panel.setAttribute('aria-label', 'Disposable motion validation');
    panel.innerHTML = '<h2>Live animation boundary check</h2><p id="finite">Finite CSS animation</p><p id="transition">Finite CSS transition</p><p id="cancel">Canceled animation</p><p id="infinite">Infinite animation</p><p id="paused">Paused animation</p><p id="zero">Zero playback rate</p>';
    document.querySelector('main')!.prepend(panel);
    const style = document.createElement('style');
    style.textContent = '@keyframes validation-shift { from { transform: translateX(0); } to { transform: translateX(8px); } } #finite { animation: validation-shift 1.5s linear 1; } #transition { transition: transform 1.2s linear; } #infinite { animation: validation-shift 1s linear infinite alternate; }';
    document.head.append(style);
    const finite = document.querySelector('#finite')!;
    finite.addEventListener('animationend', () => finite.setAttribute('data-completed', 'true'));
    const transition = document.querySelector('#transition') as HTMLElement;
    transition.addEventListener('transitionend', () => transition.setAttribute('data-completed', 'true'));
    void transition.offsetWidth;
    transition.style.transform = 'translateX(8px)';
    const cancelEl = document.querySelector('#cancel')!;
    const cancel = cancelEl.animate([{transform:'translateX(0)'}, {transform:'translateX(8px)'}], 10000);
    cancel.finished.catch(() => cancelEl.setAttribute('data-canceled', 'true'));
    setTimeout(() => cancel.cancel(), 150);
    const paused = document.querySelector('#paused')!.animate([{opacity:1}, {opacity:0.8}], 10000);
    paused.pause();
    const zero = document.querySelector('#zero')!.animate([{opacity:1}, {opacity:0.8}], 10000);
    zero.playbackRate = 0;
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
  // Independent oracle: real browser CSS completion events must precede axe.
  // A no-wait implementation would return with these finite motions still running.
  const before = await page.evaluate(() => document.getAnimations().map(a => ({ type:a.constructor.name, state:a.playState, iterations:a.effect!.getTiming().iterations, rate:a.playbackRate })));
  expect(before.some(a => a.type === 'CSSAnimation' && a.iterations === 1 && a.state === 'running')).toBe(true);
  expect(before.some(a => a.type === 'CSSTransition' && a.state === 'running')).toBe(true);
  const start = Date.now();
  await waitForAnimationsToSettle(page);
  const elapsed = Date.now() - start;
  await expect(page.locator('#finite')).toHaveAttribute('data-completed','true');
  await expect(page.locator('#transition')).toHaveAttribute('data-completed','true');
  await expect(page.locator('#cancel')).toHaveAttribute('data-canceled','true');
  const after = await page.evaluate(() => document.getAnimations().map(a => ({type:a.constructor.name,state:a.playState,iterations:a.effect!.getTiming().iterations,rate:a.playbackRate})));
  expect(after.some(a => a.iterations === Infinity && a.state === 'running')).toBe(true);
  expect(after.some(a => a.state === 'paused')).toBe(true);
  expect(after.some(a => a.rate === 0)).toBe(true);
  await expectAccessible(page);
  // Confirm the axe guard remains active for a real contrast defect.
  await page.locator('#finite').evaluate(el => { (el as HTMLElement).style.color = '#aaa'; (el as HTMLElement).style.backgroundColor = '#fff'; });
  let rejected = false;
  try { await expectAccessible(page); } catch { rejected = true; }
  expect(rejected, 'axe must still reject light gray text on a white background').toBe(true);
  await page.locator('#finite').evaluate(el => { (el as HTMLElement).style.removeProperty('color'); (el as HTMLElement).style.removeProperty('background-color'); });
  await page.screenshot({path: `${evidence}/motion-boundary.png`, fullPage:true});
  await writeFile(`${evidence}/motion-observations.json`, JSON.stringify({surface:'/components/Timeline',cpuThrottle:4,before,after,elapsedMs:elapsed,finiteAnimationEnd:true,finiteTransitionEnd:true,canceled:true,axePassedAfterSettle:true,axeRejectedDeliberateContrastDefect:rejected}, (_key,value) => value === Infinity ? 'Infinity' : value, 2));
});
