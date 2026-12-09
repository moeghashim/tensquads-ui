import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9E5GAPNDN9AB9MDJZY1FYEQ';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
 await page.goto('http://127.0.0.1:5191/templates/onboarding?locale=ar&theme=light&frame=true');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 for(const name of ['برجر سماش لآخر الليل','حي العليا · مفتوح حتى ٣ فجراً','متوسط (٣٢–٣٦ ر.س)','ابدأ دراسة السوق'])await page.getByRole('button',{name,exact:true}).click();
 const tile=page.getByRole('article').filter({has:page.getByText('فجوة آخر الليل',{exact:true})});
 await expect(tile).toBeVisible();
 await expect(tile.locator('[aria-live="polite"]')).toHaveText('بعد ٠١:٠٠');
 await tile.scrollIntoViewIfNeeded();
 const result=await tile.evaluate(tile=>{
  const wheels=[...tile.querySelectorAll('.ts-motion-wheel')];
  return {spoken:tile.querySelector('[aria-live]').textContent,leftToRightDigits:wheels.map(w=>({glyph:w.firstElementChild.children[Number(w.firstElementChild.style.getPropertyValue('--motion-digit'))].textContent,x:w.getBoundingClientRect().x})).sort((a,b)=>a.x-b.x).map(i=>i.glyph).join('')};
 });
 expect(result.leftToRightDigits).toBe('٠١٠٠');
 await page.screenshot({path:evidence+'/onboarding-arabic-late-night.png',fullPage:true});
 await writeFile(evidence+'/onboarding-result.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
}finally{await browser.close();}
