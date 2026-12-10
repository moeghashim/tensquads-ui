import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const dir = '~/.no-mistakes/evidence/01M9EJZN86ZZ8DBJ7875DTDBMQ';
const browser = await chromium.launch();
const results = [];
try {
  for (let iteration = 0; iteration < 3; iteration++) {
    for (const name of ['app-shell', 'dashboard', 'list', 'settings']) {
      const context = await browser.newContext({ viewport: {width: 1280, height: 720} });
      await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
      const page = await context.newPage();
      const events = [];
      await page.exposeFunction('recordClick', data => events.push(data));
      await page.addInitScript(() => {
        document.addEventListener('click', event => {
          const link = event.target.closest?.('a');
          window.recordClick({type: 'click-capture', x:event.clientX, y:event.clientY, tag:event.target.tagName, href:link?.href, target:link?.target, base:document.querySelector('base')?.target, frame:location.href});
        }, true);
      });
      page.on('framenavigated', frame => events.push({type:'navigation', main:frame === page.mainFrame(), url:frame.url()}));
      try {
        await page.goto(`http://127.0.0.1:5196/templates/${name}?locale=en&dir=ltr&theme=light`);
        await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
        await expect(page.locator('.sl-scale-outer')).toHaveAttribute('data-stage-ready', 'true');
        const frame = page.frameLocator('.stage-frame');
        await expect(frame.locator('html')).toHaveAttribute('data-hydrated', 'true');
        await frame.getByRole('link', { name: 'Ask Petra' }).click();
        await expect(page).toHaveURL(/\/templates\/chat\?/);
        results.push({name, iteration, result:'pass', events});
        await context.tracing.stop();
      } catch (error) {
        results.push({name, iteration, result:'fail', error:String(error), events});
        await page.screenshot({path:`${dir}/phase5-launcher-failure.png`, fullPage:true});
        await context.tracing.stop({path:`${dir}/phase5-launcher-failure.zip`});
        throw error;
      } finally {
        await writeFile(`${dir}/phase5-launcher-diagnostics.json`, JSON.stringify(results, null, 2));
        await context.close();
      }
    }
  }
} finally { await browser.close(); }
console.log(JSON.stringify(results, null, 2));
