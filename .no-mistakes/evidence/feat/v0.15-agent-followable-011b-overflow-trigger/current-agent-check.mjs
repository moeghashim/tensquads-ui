import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const out='~/.no-mistakes/evidence/01M9F06FNXV5KXDG7C9ADTJH04';
const browser=await chromium.launch();
const observations=[];
try {
 for(const locale of ['en','ar']) for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.goto('http://127.0.0.1:5199/?locale='+locale);
  const read=()=>page.evaluate(()=>window.validationAgent.snapshot().filter(e=>!e.offPage && e.component!=='more'));
  await expect.poll(async()=>(await read()).length).toBeGreaterThan(0);
  const assertLabels=async(stage)=>{
   const controls=await read();
   const labels=controls.map(e=>e.label?.trim());
   expect(labels.every(Boolean)).toBe(true);
   expect(new Set(labels).size).toBe(labels.length);
   observations.push({locale,width,stage,controls});
  };
  await assertLabels('initial real builder render');
  if(width===390 && locale==='ar'){
   await page.getByRole('button',{name:'إضافة خطوة',exact:true}).click();
   const end=page.locator('#builder-palette').getByRole('button',{name:'خطوة النهاية',exact:true});
   await end.click();
   await assertLabels('insert end');
   await page.getByRole('button',{name:'لوحة الخصائص',exact:true}).click();
   const dup=page.getByRole('button',{name:/نسخ الخطوة/});
   await dup.click();
   await assertLabels('duplicate end');
   await page.getByRole('textbox',{name:'العنوان',exact:true}).fill('النهاية');
   await assertLabels('rename end');
  }
  await page.screenshot({path:out+'/agent-builder-'+locale+'-'+width+'.png',fullPage:true,animations:'disabled'});
  await page.close();
 }
 await writeFile(out+'/live-agent-snapshots.json',JSON.stringify(observations,null,2));
 console.log(observations.map(({locale,width,stage,controls})=>({locale,width,stage,controls:controls.length,unique:true})));
}finally {await browser.close();}
