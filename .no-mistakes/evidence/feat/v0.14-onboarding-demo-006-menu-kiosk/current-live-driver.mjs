import {chromium, expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9B89MSBREM5KTXBQGCBP4CA';
const results=[];const errors=[];const external=[];
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(!new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/))external.push(r.url())});
const fmt=(n,l='en')=>new Intl.NumberFormat(l==='ar'?'ar-EG-u-nu-arab':'en-US',{style:'currency',currency:'SAR',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:Number.isInteger(n)?0:2}).format(n);
async function open(menu='burgers',locale='en',theme='light',mobile=false){await page.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:1000});await page.goto(`http://127.0.0.1:5196/?menu=${menu}&locale=${locale}&theme=${theme}`);await expect(page.locator('.ob-kiosk__title')).toBeVisible();}
async function shot(name){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))});await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true});}
async function clear(){const dec=page.locator('.ob-kiosk__order-aside .ob-kiosk__qty-btn').filter({hasText:'−'});while(await dec.count())await dec.first().click();await expect(page.locator('.ob-kiosk__checkout-btn')).toBeDisabled();}
async function totals(values,l='en'){for(const [i,v] of values.entries())await expect(page.locator('.ob-kiosk__totals .ob-kiosk__tabular').nth(i)).toHaveText(fmt(v,l));}
async function run(name,fn){try{const detail=await fn();results.push({name,result:'pass',detail});console.log('PASS',name)}catch(e){results.push({name,result:'fail',detail:e.stack});console.log('FAIL',name,e.message);await shot('failure-'+results.length).catch(()=>{});}}
try{
await run('Browse all three menus in en/ar, light/dark, desktop and 390px, with loaded WebP photos and category navigation',async()=>{
 for(const menu of ['burgers','cafe','cantina'])for(const locale of ['en','ar'])for(const theme of ['light','dark']){
  const mobile=theme==='dark';await open(menu,locale,theme,mobile);
  await page.getByRole('radio',{name:locale==='en'?'All':'الكل',exact:true}).click();
  const cards=page.locator('article');expect(await cards.count()).toBe({burgers:11,cafe:5,cantina:6}[menu]);
  for(const img of await cards.locator('img').all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);expect(await img.getAttribute('srcset')).toContain('320w');expect(await img.getAttribute('srcset')).toContain('640w');expect(await img.evaluate(e=>e.currentSrc)).toMatch(/\.webp/);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(mobile){const grid=await page.locator('.ob-kiosk__grid').boundingBox();const summary=await page.locator('.ob-kiosk__order-aside').boundingBox();expect(summary.y).toBeGreaterThanOrEqual(grid.y+grid.height-1);}
  await page.evaluate(()=>scrollTo(0,0));await shot(`${menu}-${locale}-${theme}-${mobile?'390':'desktop'}`);
 }
 return '12 rendered combinations; all category item counts, decoded photos, no horizontal overflow, mobile summary below grid.';
});
await run('Burger keyboard customization traps and restores focus, applies Triple prices and preserves pickle removals in both languages',async()=>{
 for(const locale of ['en','ar']){
  await open('burgers',locale);await clear();
  const card=page.locator('[data-item-id="classic_smash"]');
  await card.getByRole('button').last().focus();await page.keyboard.press('Enter');
  const trigger=card.getByRole('button').first();await trigger.focus();await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
  for(let i=0;i<22;i++){await page.keyboard.press('Tab');expect(await dialog.evaluate(e=>e.contains(document.activeElement))).toBe(true)}
  const pickle=dialog.getByRole('switch',{name:locale==='en'?'House pickles':'مخلل البيت',exact:true});await pickle.focus();await page.keyboard.press('Space');await expect(pickle).toHaveAttribute('aria-checked','false');
  await dialog.getByRole('button').first().focus();await page.keyboard.press('Enter');await expect(dialog).toBeHidden();await expect(trigger).toBeFocused();
  await trigger.click();await expect(dialog).toBeVisible();await page.keyboard.press('Escape');await expect(dialog).toBeHidden();await expect(trigger).toBeFocused();
  await trigger.click();await expect(dialog).toBeVisible();await dialog.getByRole('button').last().click();await expect(dialog).toBeHidden();await expect(trigger).toBeFocused();
  const removal=locale==='en'?'No House pickles':'بدون مخلل البيت';await expect(page.locator('.ob-kiosk__order-aside')).toContainText(removal);expect(await page.locator('.ob-kiosk__order-row').count()).toBe(2);
  await page.locator('.ob-kiosk__checkout-btn').click();await expect(page.locator('.ob-kiosk__receipt-card')).toContainText(removal);await shot(`burger-removal-confirmation-${locale}`);
  await open('burgers',locale);await clear();
  for(const [id,increase,price] of [['classic_smash',8,42],['truffle_swiss',12,54],['nashville_chicken',12,50],['smoky_bbq',12,56]]){
   await page.locator(`[data-item-id="${id}"]`).getByRole('button').first().click();const d=page.getByRole('dialog');
   const triple=d.getByRole('radio',{name:new RegExp(locale==='en'?'^Triple':'^تريبل')});await expect(triple).toContainText(fmt(increase,locale));await triple.focus();await page.keyboard.press('Space');await expect(triple).toHaveAttribute('aria-checked','true');
   await expect(d.getByRole('button').first()).toContainText(fmt(price,locale));await shot(`triple-${id}-${locale}`);await d.getByRole('button').first().click();await expect(d).toBeHidden();
  }
  await totals([202,30.30,232.30],locale);await page.locator('.ob-kiosk__checkout-btn').click();await totals([202,30.30,232.30],locale);await shot(`triple-receipt-${locale}`);
 }
 return 'Keyboard Enter/Space and 22 Tab steps; two distinct pickle variants; Triple 42/54/50/56, subtotal 202, VAT 30.30, total 232.30 in en/ar.';
});
await run('Café Matcha quick-add and customized milk prices agree with displayed amounts in en/ar',async()=>{
 for(const locale of ['en','ar']){
  await open('cafe',locale);await clear();const card=page.locator('[data-item-id="matcha"]');await expect(card.locator('.ob-kiosk-card__price')).toHaveText(fmt(25,locale));await card.getByRole('button').last().click();await totals([25,3.75,28.75],locale);
  await card.getByRole('button').first().click();const d=page.getByRole('dialog');const whole=d.getByRole('radio',{name:new RegExp(locale==='en'?'^Whole':'^كامل الدسم')});await expect(whole).toContainText(fmt(3,locale));await whole.click();await expect(d.getByRole('button').first()).toContainText(fmt(22,locale));await d.getByRole('button').first().click();await expect(d).toBeHidden();await totals([47,7.05,54.05],locale);await page.locator('.ob-kiosk__checkout-btn').click();await totals([47,7.05,54.05],locale);await shot(`cafe-price-receipt-${locale}`);
 }
 return 'Matcha default oat 25 and whole milk 22; combined subtotal 47, VAT 7.05, total 54.05.';
});
await run('Quantity changes recalculate 15% VAT, zero removes lines, empty checkout is blocked, checkout and restart work',async()=>{
 await open();await totals([99,14.85,113.85]);await page.getByRole('button',{name:'Increase Classic Smash quantity'}).focus();await page.keyboard.press('Enter');await totals([133,19.95,152.95]);await page.getByRole('button',{name:'Decrease Classic Smash quantity'}).click();await totals([99,14.85,113.85]);await clear();await totals([0,0,0]);await page.locator('.ob-kiosk__checkout-btn').focus();await page.keyboard.press('Enter');await expect(page.getByText('Order confirmed',{exact:true})).toHaveCount(0);await shot('empty-order-guard');
 await page.getByRole('radio',{name:'Sides',exact:true}).focus();await page.keyboard.press('Space');await expect(page.locator('article')).toHaveCount(3);await page.locator('[data-item-id="fries"]').getByRole('button').click();await totals([14,2.10,16.10]);await page.locator('.ob-kiosk__checkout-btn').click();await expect(page.getByText('Order confirmed',{exact:true})).toBeVisible();await totals([14,2.10,16.10]);const checkout=await page.locator('body').getAttribute('data-checkout');expect(JSON.parse(checkout).totals).toEqual({itemCount:1,subtotal:14,vat:2.1,total:16.1});await shot('quantity-checkout');await page.getByRole('button',{name:'Start new order',exact:true}).click();await totals([99,14.85,113.85]);return 'Seed 99/14.85/113.85 → quantity 133/19.95/152.95 → empty 0 → fries receipt 14/2.10/16.10; callback and restart verified.';
});
await run('Cantina filters highlight unsafe dishes and localize removed default tortillas through checkout',async()=>{
 for(const locale of ['en','ar']){
  await open('cantina',locale);await clear();
  const halal=page.getByRole('button',{name:locale==='en'?'Halal':'حلال',exact:true});await expect(halal).toHaveAttribute('aria-pressed','true');await expect(page.locator('[data-item-id="birria_tacos"]')).toHaveAttribute('data-excluded','true');await expect(page.locator('[data-item-id="tres_leches"]')).toHaveAttribute('data-excluded','true');
  await halal.focus();await page.keyboard.press('Enter');await expect(page.locator('[data-item-id="birria_tacos"]')).not.toHaveAttribute('data-excluded','true');
  const nuts=page.getByRole('button',{name:locale==='en'?'No nuts':'بدون مكسرات',exact:true});await nuts.click();await expect(page.locator('[data-item-id="mole_poblano"]')).toHaveAttribute('data-excluded','true');await expect(page.locator('[data-item-id="guacamole"]')).not.toHaveAttribute('data-excluded','true');await shot(`cantina-nuts-${locale}`);await nuts.click();
  const vegan=page.getByRole('button',{name:locale==='en'?'Vegan':'نباتي صرف',exact:true});await vegan.click();await expect(page.locator('article[data-excluded="true"]')).toHaveCount(5);await expect(page.locator('[data-item-id="guacamole"]')).not.toHaveAttribute('data-excluded','true');await vegan.click();
  const mole=page.locator('[data-item-id="mole_poblano"]');await mole.getByRole('button').last().click();await mole.getByRole('button').first().click();const d=page.getByRole('dialog');await d.getByRole('switch',{name:locale==='en'?'Extra corn tortillas':'تورتيلا ذرة إضافية',exact:true}).click();await d.getByRole('button').first().click();await expect(d).toBeHidden();const removal=locale==='en'?'No Extra corn tortillas':'بدون تورتيلا ذرة إضافية';await expect(page.locator('.ob-kiosk__order-aside')).toContainText(removal);await expect(page.locator('.ob-kiosk__order-row')).toHaveCount(2);await totals([136,20.4,156.4],locale);await page.locator('.ob-kiosk__checkout-btn').click();await expect(page.locator('.ob-kiosk__receipt-card')).toContainText(removal);await shot(`cantina-tortilla-receipt-${locale}`);
 }return 'Halal excludes pork/alcohol; No nuts excludes mole; Vegan excludes five dishes; removing filters restores state; tortilla removal retained separately in both locales.';
});
expect(errors).toEqual([]);expect(external).toEqual([]);
}finally{await browser.close();await writeFile(`${evidence}/live-scenarios.json`,JSON.stringify({results,pageErrors:errors,externalRequests:external},null,2));}
if(results.some(r=>r.result==='fail'))process.exitCode=1;
