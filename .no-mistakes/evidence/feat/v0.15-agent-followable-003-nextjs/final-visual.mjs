import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch();
try {
 const ctx=await browser.newContext({colorScheme:'dark',reducedMotion:'reduce',viewport:{width:1440,height:1000}});
 const page=await ctx.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:64304/');
 await expect(page.locator('html')).toHaveAttribute('dir','rtl');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('button',{name:'إجراءات «سير عمل من الخادم»'}).click();
 await expect(page.getByRole('menu')).toBeVisible();
 await page.screenshot({path:'~/.no-mistakes/evidence/01M9F6F4VXD17PQEX1P56NG2FD/arabic-dark-workflow-menu.png',fullPage:true});
 await page.keyboard.press('Escape');
 await expect(page.getByRole('menu')).not.toBeVisible();
 expect(errors).toEqual([]);
 console.log('Arabic RTL dark production app: workflow menu opens and Escape closes it; no page errors.');
} finally {await browser.close()}
