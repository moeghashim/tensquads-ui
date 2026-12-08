import { chromium, expect } from '{run-worktree}/node_modules/@playwright/test/index.mjs';
import { writeFile } from 'node:fs/promises';
const out = '~/.no-mistakes/evidence/01M9AVTZSJ7J1W2Q9M876KPC6S';
const browser = await chromium.launch();
const observations = [];
async function open(page, route) {
  await page.goto('http://127.0.0.1:5198'+route+(route.includes('?')?'&':'?')+'locale=en&dir=ltr&theme=light');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await page.evaluate(() => document.fonts.ready);
}
async function measure(page, label) {
  const fields = await page.locator('main input, main textarea, main [contenteditable="true"], main [data-slot="time-input-segment"]').evaluateAll(els => els.filter(el => {
    const r=el.getBoundingClientRect(); return el.getAttribute('aria-hidden') !== 'true' && r.width>0 && r.height>0 && getComputedStyle(el).visibility !== 'hidden' && !el.disabled && !el.readOnly && !['checkbox','radio','range','file','button','submit','hidden'].includes(el.type);
  }).map(el => { const s=getComputedStyle(el), r=el.getBoundingClientRect(); return { name:el.getAttribute('aria-label')||el.getAttribute('placeholder')||el.getAttribute('data-slot')||el.name, tag:el.tagName, font:s.fontSize, line:s.lineHeight, height:r.height, innerHeight:el.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom), value:el.value??el.textContent }; }));
  const width=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));
  observations.push({label,fields,width});
  for(const f of fields) { expect(f.font, label+' '+f.name).toBe('16px'); }
  expect(width.content,label+' overflow').toBeLessThanOrEqual(width.viewport);
}
try {
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  const page=await ctx.newPage();
  for(const name of ['Input','Field','Textarea','Chat','Combobox','Autocomplete','NumberInput','CurrencyInput','PhoneInput','PasswordInput','OtpInput','TimeInput','TokenInput','DateRangePicker','Inspector','Feedback']) {
    await open(page,'/components/'+name); await measure(page,name);
    if(['Input','Textarea','Combobox','NumberInput','PhoneInput','PasswordInput','TimeInput','TokenInput'].includes(name)) {
      const stage=page.locator('main');
      await stage.screenshot({path:out+'/touch-'+name+'.png',animations:'disabled'});
    }
  }
  await open(page,'/components/InlineEdit');
  await page.getByRole('button',{name:/Packing note/}).first().click();
  await page.getByRole('textbox',{name:'Packing note'}).fill('Touch edit — packing note');
  await measure(page,'InlineEdit active');
  await page.getByRole('textbox',{name:'Packing note'}).screenshot({path:out+'/touch-InlineEdit.png'});
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button',{name:/Touch edit — packing note/}).first()).toBeVisible();
  await open(page,'/components/CommandPalette'); await page.getByRole('button',{name:'Open search'}).click();
  const dialog=page.getByRole('dialog'); await dialog.locator('input').fill('product');
  await expect(dialog.locator('input')).toHaveValue('product');
  expect(await dialog.locator('input').evaluate(el=>getComputedStyle(el).fontSize)).toBe('16px');
  await dialog.screenshot({path:out+'/touch-CommandPalette.png'});
  await open(page,'/components/RecordTable');
  const card=page.getByTestId('record-table-products-card');
  const grid=card.getByRole('grid',{name:'Products',exact:true});
  const price=grid.locator('tbody tr[data-row-id]').first().locator('[data-col="price"]');
  await price.click(); await price.locator('input').fill('123'); await measure(page,'RecordTable price editing');
  await card.screenshot({path:out+'/touch-RecordTable-editor.png'}); await page.keyboard.press('Escape');
  await card.getByRole('button',{name:/^Filter/}).click();
  await page.getByLabel('Value for Product').fill('Bag'); await measure(page,'RecordTable filter');
  await page.screenshot({path:out+'/touch-RecordTable-filter.png'});
  await open(page,'/templates/products?frame=true');
  const search=page.getByRole('searchbox',{name:'Search products'}); await search.fill('bag'); await expect(search).toHaveValue('bag'); await measure(page,'Products search');
  await page.screenshot({path:out+'/touch-Products-search.png'});
  await open(page,'/chat'); const store=page.getByRole('textbox',{name:'Store name'});
  await store.fill('Touch store — long name'); await expect(store).toHaveValue('Touch store — long name'); await measure(page,'Chat Store plan');
  await store.scrollIntoViewIfNeeded(); await page.screenshot({path:out+'/touch-Chat-store-plan.png'});
  const viewport=await page.locator('meta[name="viewport"]').getAttribute('content');
  expect(viewport).not.toMatch(/maximum-scale|user-scalable\s*=\s*no/i);
  observations.push({label:'touch pointer and zoom policy',coarse:await page.evaluate(()=>matchMedia('(pointer: coarse)').matches),viewport});
  await page.setViewportSize({width:1440,height:900});
  await open(page,'/components/Input');
  const sidebarSearch=page.locator('.sl-sidebar-search input');
  await expect(sidebarSearch).toBeVisible(); await sidebarSearch.fill('Input'); await expect(sidebarSearch).toHaveValue('Input');
  expect(await sidebarSearch.evaluate(el=>getComputedStyle(el).fontSize)).toBe('16px');
  await page.locator('.sl-sidebar').screenshot({path:out+'/touch-sidebar-search.png'});
  observations.push({label:'Coarse pointer on wide touch screen, sidebar search',font:await sidebarSearch.evaluate(el=>getComputedStyle(el).fontSize),value:await sidebarSearch.inputValue()});
  await ctx.close();
  const desktop=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}); const dp=await desktop.newPage();
  await open(dp,'/chat');
  expect(await dp.getByRole('textbox',{name:'Store name'}).evaluate(el=>getComputedStyle(el).fontSize)).toBe('12px');
  await dp.getByRole('textbox',{name:'Store name'}).scrollIntoViewIfNeeded(); await dp.screenshot({path:out+'/desktop-Chat-store-plan.png'});
  observations.push({label:'Desktop Chat Store name retains 12px',fine:await dp.evaluate(()=>matchMedia('(pointer: fine)').matches),font:await dp.getByRole('textbox',{name:'Store name'}).evaluate(el=>getComputedStyle(el).fontSize)});
  await desktop.close();
  console.log('Live all-variant measurements, editing, layout, zoom guard, and screenshots passed.');
} finally {
  await writeFile(out+'/live-measurements.json',JSON.stringify(observations,null,2));
  await browser.close();
}
