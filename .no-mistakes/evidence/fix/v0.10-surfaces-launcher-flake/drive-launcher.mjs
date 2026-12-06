import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
const require = createRequire(`${process.cwd()}/package.json`);
const { chromium, expect } = require('@playwright/test');
const evidence = '~/.no-mistakes/evidence/01M95BRCD7ZTF6Y1AF4MQ3C3YY';
const browser = await chromium.launch();
const results = [];
try {
  for (const name of ['app-shell','dashboard','list','settings']) {
    const context = await browser.newContext({viewport:{width:390,height:844}});
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    let release;
    const gate = new Promise(resolve=>{release=resolve});
    let blocked=0;
    await page.route('**/templates/**',async route=>{
      if (new URL(route.request().url()).searchParams.get('frame')==='true' && route.request().isNavigationRequest()) {
        blocked++;
        await gate;
      }
      await route.continue();
    });
    try {
      await page.goto(`http://127.0.0.1:5195/templates/${name}?locale=en&dir=ltr&theme=light`,{waitUntil:'domcontentloaded'});
      await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
      await expect.poll(()=>blocked).toBeGreaterThan(0);
      await expect(page.locator('.sl-scale-outer')).toHaveAttribute('data-stage-ready','true');
      await expect(page.locator('.stage-bar').getByRole('radio',{name:'390px',exact:true})).toBeChecked();
      const frame = page.frameLocator('.stage-frame');
      const beforeRelease = await page.locator('.stage-frame').evaluate(el=>el.contentDocument?.documentElement?.getAttribute('data-hydrated') ?? null);
      expect(beforeRelease).not.toBe('true');
      release();
      await expect(frame.locator('html')).toHaveAttribute('data-hydrated','true');
      const iframeWidth=await frame.locator('html').evaluate(()=>window.innerWidth);
      expect(iframeWidth).toBeGreaterThan(0);
      expect(iframeWidth).toBeLessThanOrEqual(390);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      const launcher=frame.getByRole('link',{name:'Ask Petra'});
      await expect(launcher).toBeVisible();
      await launcher.scrollIntoViewIfNeeded();
      await page.screenshot({path:`${evidence}/${name}-mobile-ready.png`,fullPage:true});
      await launcher.click();
      await expect(page).toHaveURL(/\/templates\/chat\?/);
      await expect(page.locator('.doc-head h1')).toHaveText('Chat');
      await expect(page.frameLocator('.stage-frame').locator('html')).toHaveAttribute('data-hydrated','true');
      await expect(page.frameLocator('.stage-frame').locator('.site-header')).toHaveCount(0);
      await expect(page.frameLocator('.stage-frame').locator('iframe')).toHaveCount(0);
      expect(errors).toEqual([]);
      if (name==='app-shell') await page.screenshot({path:`${evidence}/mobile-chat-destination.png`,fullPage:true});
      results.push({name,viewport:390,blockedIframeRequests:blocked,hostReadyBeforeIframeHydrated:true,iframeWidth,destination:page.url(),nestedFrames:0,pageErrors:errors});
    } finally {release(); await context.close();}
  }
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  await page.goto('http://127.0.0.1:5195/templates/dashboard?locale=en&dir=ltr&theme=light');
  await expect(page.locator('.sl-scale-outer')).toHaveAttribute('data-stage-ready','true');
  await expect(page.frameLocator('.stage-frame').locator('html')).toHaveAttribute('data-hydrated','true');
  await page.screenshot({path:`${evidence}/dashboard-fit-desktop.png`,fullPage:true});
  await page.close();
} finally {
  await browser.close();
  await writeFile(`${evidence}/launcher-observations.json`,JSON.stringify(results,null,2));
}
console.log(JSON.stringify(results,null,2));
