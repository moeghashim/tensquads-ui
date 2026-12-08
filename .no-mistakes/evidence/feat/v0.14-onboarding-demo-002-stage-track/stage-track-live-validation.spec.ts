import { writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openPreview } from './helpers/preview';

const evidence = '~/.no-mistakes/evidence/01M9B3KR42MR0AC87CR8BNGY05';

test('local StageTrack controlled navigation, keyboard and D56 portrait contract', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openPreview(page, { locale: 'en', direction: 'ltr', theme: 'light' }, '/components/StageTrack');
  const track = page.getByRole('region', { name: 'Interactive stage track', exact: true });
  const controls = page.getByRole('radiogroup', { name: 'Stage', exact: true });
  const labels = ['Idea', 'Market', 'Website', 'Menu', 'Launch'];
  const observations = [];
  for (const [label, states] of [
    ['Idea', ['current', 'upcoming', 'upcoming', 'upcoming', 'upcoming']],
    ['Launch', ['done', 'done', 'done', 'done', 'current']],
    ['Market', ['done', 'current', 'upcoming', 'upcoming', 'upcoming']],
  ] as const) {
    await controls.getByRole('radio', { name: label, exact: true }).click();
    for (let i = 0; i < labels.length; i++) {
      await expect(track.getByRole('listitem', { name: `${labels[i]}, ${states[i]}`, exact: true })).toHaveAttribute('data-state', states[i]);
    }
    await expect(track.locator('[aria-current="step"]')).toHaveCount(1);
    await expect(track.getByRole('img')).toHaveCount(5);
    observations.push({ selected: label, stages: await track.getByRole('listitem').evaluateAll(items => items.map(item => ({name:item.getAttribute('aria-label'), current:item.getAttribute('aria-current')}))) });
  }
  await controls.getByRole('radio', { name: 'Market', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(controls.getByRole('radio', { name: 'Website', exact: true })).toBeFocused();
  await expect(track.getByRole('listitem', { name: 'Website, current', exact: true })).toHaveAttribute('aria-current', 'step');
  await expect(track.getByRole('heading', {name:'Building your website'})).toBeVisible();
  await expect(track.getByText('Angkor · Website builder', {exact:true})).toBeVisible();
  const owners = await track.getByRole('img').evaluateAll(items => items.map(item => ({name:item.getAttribute('aria-label') ?? item.getAttribute('alt'), tag:item.tagName, source:item.getAttribute('src')?.slice(0,100), inlineSvg:!!item.querySelector('svg')})));
  const animations = await track.evaluate(root => root.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>({target:(a.effect as KeyframeEffect)?.target instanceof Element ? ((a.effect as KeyframeEffect).target as Element).closest('[data-slot="stage-track-item"]')?.getAttribute('aria-label'):null, iterations:a.effect?.getTiming().iterations})));
  await writeFile(`${evidence}/navigation-observations.json`, JSON.stringify({observations, keyboard:'ArrowRight focused and selected Website', owners, animations},null,2));
  await track.screenshot({path:`${evidence}/stage-track-owners.png`});
  // Task 002 and D56 require v2 raster portraits, rejecting the superseded SVG artwork.
  expect(owners.every(owner => owner.tag === 'IMG' && !owner.source?.startsWith('data:image/svg'))).toBe(true);
});

test('local StageTrack reduced motion has no continuing portrait transforms', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await openPreview(page, {locale:'en',direction:'ltr',theme:'light'}, '/components/StageTrack');
  const track = page.getByRole('region', {name:'Interactive stage track',exact:true});
  const motion = [];
  for (const stage of ['Website','Idea','Launch','Market']) {
    if (stage !== 'Website') await page.getByRole('radiogroup',{name:'Stage',exact:true}).getByRole('radio',{name:stage,exact:true}).click();
    await expect(track.getByRole('listitem',{name:`${stage}, current`,exact:true})).toHaveAttribute('aria-current','step');
    const animations = await track.evaluate(root=>root.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>({iterations:a.effect?.getTiming().iterations,frames:(a.effect as KeyframeEffect).getKeyframes()})));
    motion.push({stage,animations});
    for (const animation of animations) {
      expect(animation.iterations).not.toBe(Infinity);
      for (const frame of animation.frames) expect(Object.keys(frame).filter(key=>!['offset','computedOffset','easing','composite'].includes(key))).toEqual(['opacity']);
    }
  }
  await writeFile(`${evidence}/reduced-motion-observations.json`,JSON.stringify(motion,null,2));
});
