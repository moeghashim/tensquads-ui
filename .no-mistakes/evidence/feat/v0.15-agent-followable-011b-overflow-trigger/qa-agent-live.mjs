import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch();
const results=[];
try {
 const page=await browser.newPage();
 for(const locale of ['en','ar']) {
  for(const width of [1440,390]) {
   await page.setViewportSize({width,height:900});
   await page.goto(`http://127.0.0.1:5199/qa-harness.html?locale=${locale}`);
   await expect(page.locator('.builder-bar')).toBeVisible();
   if(width===390) await expect(page.locator('.builder-phone-flow')).toBeVisible();
   else await expect(page.locator('#builder-inspector')).toBeVisible();
   const snapshot=await page.evaluate(()=>window.qaAgent.snapshot().filter(e=>!e.offPage&&e.component!=='more'));
   expect(snapshot.length).toBeGreaterThan(0);
   const labels=snapshot.map(e=>e.label?.trim());
   expect(labels.every(Boolean)).toBe(true);
   expect(labels).toContain(width===390 ? (locale==='en'?'Workflow actions':'إجراءات مسار العمل') : (locale==='en'?'+ Connect to a step':'+ ربط بخطوة'));
   expect(new Set(labels).size).toBe(labels.length);
   results.push({surface:'real WorkflowBuilder mounted in disposable browser host; synthetic support demo',locale,width,snapshot});
  }
 }
 await writeFile('~/.no-mistakes/evidence/01M9F06FNXV5KXDG7C9ADTJH04/live-agent-results.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results.map(({snapshot,...rest})=>({...rest,distinctNamedControls:snapshot.length})),null,2));
} finally {await browser.close();}
