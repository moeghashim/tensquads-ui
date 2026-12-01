import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { openPreview, expectAccessible, expectNoHorizontalScroll } from './helpers/preview';
const evidence='~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/current-validation';
// Existing published component inventory, independently fixed for task 004.
const names='Button Menu Tooltip Chip SegmentedControl Input Field DateRangePicker Switch Form Badge Dialog EmptyState StatTile BarChart Bars Distribution DataTable Card Chat ChatReply ChatLauncher ApprovalCard OwnerMessageView Squadmate PageHeader Sidebar ThemeToggle Toolbar CommandPalette Node Canvas Palette Inspector MiniMap WorkflowCard'.split(' ');
for(const locale of ['en','ar'] as const) for(const theme of ['light','dark'] as const) {
 test(`phase layout accessibility and specimen containment ${locale} ${theme}`,async({page})=>{
  const errors:string[]=[];page.on('pageerror', e=>errors.push(e.message));
  await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme},'/components');
  await expect(page.locator('.component-card')).toHaveCount(36);
  for(const width of [1440,390]) {
   await page.setViewportSize({width,height:900});
   await expect.poll(()=>page.locator('.component-card__specimen').evaluateAll(els=>els.every(e=>Number.parseFloat(getComputedStyle(e).getPropertyValue('--specimen-scale'))>0))).toBe(true);
   const clipped=await page.locator('.component-card__specimen').evaluateAll(els=>els.flatMap(e=>{const r=e.getBoundingClientRect(),s=e.parentElement!.getBoundingClientRect();return r.left<s.left-1||r.right>s.right+1||r.top<s.top-1||r.bottom>s.bottom+1?[e.parentElement!.dataset.component]:[]}));
   expect(clipped).toEqual([]);
   await expect(page.locator('.idx-grid').first()).toBeVisible();
   expect(await page.locator('.idx-grid').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(width===390?1:3);
   await expectAccessible(page);
   await page.screenshot({path:`${evidence}/components-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
  }
  await expectNoHorizontalScroll(page);
  // Every wrapped mobile tab remains reachable and updates the panel.
  const tabs=page.getByRole('tablist').getByRole('tab');
  for(let i=1;i<8;i++) {await tabs.nth(i).click();await expect(tabs.nth(i)).toHaveAttribute('aria-selected','true');await expect(page.locator('.component-card')).toHaveCount([36,5,5,3,6,6,5,6][i]!);}
  await tabs.first().click();
  const card=page.locator('.component-card').filter({has:page.locator('strong',{hasText:/^Chip$/})});
  await card.click(); await expect(page).toHaveURL(new RegExp(`/components/Chip\\?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}$`));
  await expect(page.getByRole('heading',{level:1})).toHaveText('Chip');
  expect(errors).toEqual([]);
 });
}
test('phase every catalog card navigates to its documented component',async({page})=>{
 const transcript=[];
 for(const name of names){
  await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components');
  const cards=page.locator('.component-card');
  expect(await cards.locator('.idx-card__title-row strong').allTextContents()).toEqual(names);
  const card=cards.filter({has:page.locator('.idx-card__title-row strong',{hasText:new RegExp(`^${name}$`)})});
  await expect(card.locator('.component-card__specimen').locator(':scope > *').first()).toBeAttached();
  await card.click();await expect(page).toHaveURL(new RegExp(`/components/${name}\\?locale=en&dir=ltr&theme=light$`));
  await expect(page.getByRole('heading',{level:1,name,exact:true})).toBeVisible();
  transcript.push({component:name,url:page.url(),heading:await page.getByRole('heading',{level:1,name,exact:true}).innerText()});
 }
 await writeFile(`${evidence}/navigation.json`,JSON.stringify(transcript,null,2));
});
test('phase localized Markdown index retains group counts and component links',async({request})=>{
 for(const locale of ['en','ar']){
  const r=await request.get(`/components.md?locale=${locale}`);expect(r.ok()).toBe(true);expect(r.headers()['content-type']).toContain('text/markdown');
  const body=await r.text();await writeFile(`${evidence}/components-${locale}.md`,body);
  const headings=body.split('\n').filter(l=>l.startsWith('## '));expect(headings).toHaveLength(7);
  expect(headings[0]).toBe(locale==='en'?'## Actions (5)':'## الإجراءات (٥)');
  for(const name of names)expect(body).toContain(`/components/${name}.md`);
 }
});
test('phase combined filters recover from an empty selected group in both locales',async({page})=>{
 for(const locale of ['en','ar'] as const){
  await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme:'dark'},'/components');
  const tabs=page.getByRole('tablist').getByRole('tab');
  await expect(async()=>{await tabs.nth(1).click();await expect(tabs.nth(1)).toHaveAttribute('aria-selected','true');}).toPass();
  const search=page.getByRole('searchbox');
  await search.fill('   dAtErAnGePiCkEr   ');
  await expect(page.locator('.component-card')).toHaveCount(0);
  await expect(page.locator('.idx-empty')).toBeVisible();
  await expect(tabs.nth(1)).toContainText(locale==='ar'?'٠':'0');
  await page.screenshot({path:`${evidence}/empty-group-${locale}.png`,fullPage:true});
  await tabs.nth(2).click();
  await expect(page.locator('.component-card')).toHaveCount(1);
  await expect(page.locator('.component-card')).toContainText('DateRangePicker');
  await search.clear();await tabs.nth(0).click();
  await expect(page.locator('.component-card')).toHaveCount(36);
  await search.fill(locale==='ar'?'اختيار تاريخ البداية وتاريخ النهاية.':'Choose a start and end date.');
  await expect(page.locator('.component-card')).toHaveCount(1);
  await expect(page.locator('.component-card')).toContainText('DateRangePicker');
 }
});
