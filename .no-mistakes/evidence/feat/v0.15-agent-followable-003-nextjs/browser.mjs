import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M9F6F4VXD17PQEX1P56NG2FD';
const base = 'http://127.0.0.1:64304';
const browser = await chromium.launch();
const results = [];
try {
for (const motion of ['reduce','no-preference']) {
 const context = await browser.newContext({ reducedMotion:motion, viewport:{width:1440,height:1000}});
 for (const route of ['/', '/qa-market','/qa-website','/qa-menu','/qa-render']) {
 const page=await context.newPage(); const errors=[];
 page.on('pageerror', e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const res=await page.goto(base+route);
 if(route==='/qa-market')await expect(page.locator('[data-research-phase="result"]')).toBeVisible();
 if(route==='/qa-website')await expect(page.locator('[data-website-status="ready"]')).toBeVisible();
 if(route==='/qa-render')await expect(page.getByText('جاهز',{exact:true})).toBeVisible();
 if(route==='/') {
 await expect(page.getByRole('heading',{name:'نظرة عامة على المتجر'})).toBeVisible();
 await page.getByRole('button',{name:'إجراءات «سير عمل من الخادم»'}).click();
 await expect(page.getByRole('menu')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('menu')).not.toBeVisible();
 }
 const file = `${motion}-${route==='/'?'dashboard':route.slice(1)}`;
 await page.screenshot({path:`${evidence}/${file}.png`,fullPage:true});
 const tree=await page.locator('body').ariaSnapshot();
 await writeFile(`${evidence}/${file}.txt`,tree);
 console.log(file, 'status',res.status(),'errors',errors);
 const images=await page.locator('img').evaluateAll(imgs=>imgs.map(i=>({alt:i.alt,src:i.getAttribute('src'),srcset:i.getAttribute('srcset'),loaded:i.complete&&i.naturalWidth>0})));
 results.push({route,motion,status:res.status(),errors,images});
 if(route==='/qa-menu') console.log(tree);
 await page.close();
 }
 await context.close();
}
} finally {await browser.close(); await writeFile(`${evidence}/browser-results.json`,JSON.stringify(results,null,2));}
