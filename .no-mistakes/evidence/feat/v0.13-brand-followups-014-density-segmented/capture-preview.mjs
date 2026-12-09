import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch();
try {
 for(const ar of [false,true]){
  const page=await browser.newPage({viewport:{width:ar?390:1440,height:900}});
  await page.goto(`http://127.0.0.1:5196/components/RecordTable?locale=${ar?'ar':'en'}&dir=${ar?'rtl':'ltr'}&theme=${ar?'dark':'light'}`);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  const card=page.getByTestId('record-table-products-card');
  await card.getByRole('button',{name:ar?'الأعمدة':'Columns',exact:true}).click();
  const group=page.getByRole('radiogroup',{name:ar?'كثافة الصفوف':'Row density'});
  const comfortable=group.getByRole('radio',{name:ar?'مريح':'Comfortable',exact:true});
  await comfortable.focus();
  await page.keyboard.press(ar?'ArrowLeft':'ArrowRight');
  await expect(group.getByRole('radio',{name:ar?'مضغوط':'Compact',exact:true})).toHaveAttribute('aria-checked','true');
  await expect(card.getByRole('grid').first()).toHaveAttribute('data-density','compact');
  const panel=page.getByRole('dialog',{name:ar?'الأعمدة':'Columns',exact:true});
  await expect(panel).toBeVisible();
  await expect(page.locator('[data-starting-style], [data-ending-style]')).toHaveCount(0);
  await page.evaluate(async()=>{await Promise.allSettled(document.getAnimations().filter(a=>a.playState==='running'&&Number.isFinite(a.effect?.getTiming().iterations)).map(a=>a.finished));});
  await page.screenshot({path:`~/.no-mistakes/evidence/01M9D69AZ7HKMQRQZ4EE4WQSQC/preview-density-${ar?'ar-dark-mobile':'en-light-desktop'}.png`});
  console.log(`${ar?'Arabic RTL dark mobile':'English LTR light desktop'} preview: radio Compact checked; table compact; screenshot saved.`);
  await page.close();
 }
}finally{await browser.close();}
