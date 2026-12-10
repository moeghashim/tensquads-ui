import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const out='~/.no-mistakes/evidence/01M9F06FNXV5KXDG7C9ADTJH04';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1000,height:900},deviceScaleFactor:2});
 await page.goto('http://127.0.0.1:5197/nodes/support?locale=en&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const trigger=page.getByRole('button',{name:'Workflow actions',exact:true});
 await trigger.focus();
 const details=await trigger.evaluate(e=>{
  const svg=e.querySelector('svg'),s=getComputedStyle(e);
  const box=n=>{const r=n.getBoundingClientRect();return {width:r.width,height:r.height};};
  return {trigger:box(e),icon:box(svg),paddingInlineStart:s.paddingInlineStart,paddingInlineEnd:s.paddingInlineEnd,slot:e.dataset.slot};
 });
 await page.locator('.builder-bar').screenshot({path:out+'/overflow-toolbar-detail.png',animations:'disabled'});
 await writeFile(out+'/overflow-visual-defect.json',JSON.stringify(details,null,2));
 console.log(details);
}finally{await browser.close();}
