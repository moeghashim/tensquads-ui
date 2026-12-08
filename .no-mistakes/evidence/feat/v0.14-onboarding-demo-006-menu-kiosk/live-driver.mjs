import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const out='~/.no-mistakes/evidence/01M9B89MSBREM5KTXBQGCBP4CA';
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();page.setDefaultTimeout(7000);
const results=[];const errors=[];const external=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('request',r=>{if(!new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/))external.push(r.url())});
const copy={en:{all:'All',custom:'Customise',add:'Add',checkout:'Place order',addOrder:/^Add to order/,triple:/^Triple/,without:'No '},ar:{all:'الكل',custom:'تخصيص',add:'إضافة',checkout:'تأكيد الطلب',addOrder:/^إضافة إلى الطلب/,triple:/^تريبل/,without:'بدون '}};
const card=id=>page.locator(`[data-item-id="${id}"]`);
async function open(menu='burgers',locale='en',theme='light',width=1440,seed=false){await page.setViewportSize({width,height:1000});await page.goto(`http://127.0.0.1:5196/?menu=${menu}&locale=${locale}&theme=${theme}${seed?'&seed=1':''}`);await page.locator('article').first().waitFor();}
async function shot(name){await page.screenshot({path:`${out}/${name}.png`,fullPage:true});}
async function receipt(locale='en'){await expect(page.getByRole('dialog')).not.toBeVisible();await page.getByRole('button',{name:copy[locale].checkout,exact:true}).click();await page.getByRole('heading',{name:locale==='en'?'Order #104':'طلب رقم #١٠٤',exact:true}).waitFor();return await page.evaluate(()=>window.confirmed);}
async function scenario(name,fn){try{const details=await fn();results.push({name,result:'pass',details});console.log('PASS',name);}catch(e){await shot(`failure-${results.length}`).catch(()=>{});results.push({name,result:'fail',error:String(e)});console.log('FAIL',name,String(e));}}
try{
await scenario('Browse all three local demo menus in English/Arabic, light/dark, desktop/390px; categories and WebP photos load without overflow or external calls',async()=>{
 const details=[];
 for(const menu of ['burgers','cafe','cantina'])for(const locale of ['en','ar'])for(const theme of ['light','dark'])for(const width of [1440,390]){
 await open(menu,locale,theme,width);const c=copy[locale];
 await page.getByRole('radio',{name:c.all,exact:true}).click();
 await expect(page.locator('article')).toHaveCount({burgers:11,cafe:5,cantina:6}[menu]);
 for(const img of await page.locator('article img').all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(async el=>{try{await el.decode();return el.naturalWidth>0&&el.width>0&&el.getAttribute('width')==='640'&&el.getAttribute('height')==='640'&&el.currentSrc.includes('.webp')}catch{return false}})).toBe(true);}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(await page.locator('html').getAttribute('dir')).toBe(locale==='ar'?'rtl':'ltr');
 if(width===390){const grid=await page.locator('.ob-kiosk__grid').boundingBox();const summary=await page.getByRole('complementary').boundingBox();expect(summary.y).toBeGreaterThanOrEqual(grid.y+grid.height-1);}
 if((locale==='en'&&theme==='light'&&width===1440)||(locale==='ar'&&theme==='dark'&&width===390)){await page.evaluate(()=>scrollTo(0,0));await shot(`${menu}-${locale}-${theme}-${width}`);}
 const radios=page.getByRole('radiogroup').first().getByRole('radio');
 for(const radio of await radios.all()){await radio.click();await expect(radio).toHaveAttribute('aria-checked','true');expect(await page.locator('article').count()).toBeGreaterThan(0);}
 details.push(`${menu}/${locale}/${theme}/${width}: all photos decoded, category taps worked, no overflow`);
 }
 expect(errors).toEqual([]);expect(external).toEqual([]);return details;
});
await scenario('Customise burgers by keyboard, trap/restore focus, charge advertised Triple prices, and distinguish every default topping removal in both locales',async()=>{
 const details=[];
 await open();const trigger=card('classic_smash').getByRole('button',{name:'Customise Classic Smash'});await trigger.focus();await page.keyboard.press('Enter');let dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 const initial=await dialog.getByRole('img').getAttribute('src');
 await dialog.getByRole('radio',{name:'Double',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(dialog.getByRole('radio',{name:/^Triple/})).toHaveAttribute('aria-checked','true');
 await dialog.getByRole('switch',{name:'Smoked beef bacon',exact:true}).focus();await page.keyboard.press('Space');await expect(dialog.getByRole('switch',{name:'Smoked beef bacon',exact:true})).toHaveAttribute('aria-checked','true');
 await expect(dialog.getByRole('button',{name:/Add to order.*48/})).toBeVisible();expect(await dialog.getByRole('img').getAttribute('src')).not.toBe(initial);
 for(let i=0;i<25;i++){await page.keyboard.press('Tab');expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);}
 for(let i=0;i<3;i++){await page.keyboard.press('Shift+Tab');expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);}
 await shot('burger-keyboard-sheet');await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();await expect(page.getByRole('complementary').getByRole('listitem')).toHaveCount(0);
 for(const locale of ['en','ar'])for(const [id,delta,price] of [['classic_smash',8,42],['truffle_swiss',12,54],['nashville_chicken',12,50],['smoky_bbq',12,56]]){
 await open('burgers',locale);const c=copy[locale];await card(id).getByRole('button').first().click();dialog=page.getByRole('dialog');
 const triple=dialog.getByRole('radio',{name:c.triple});await expect(triple).toContainText(locale==='en'?String(delta):delta===8?'٨':'١٢');await triple.click();await expect(dialog.getByRole('button',{name:c.addOrder})).toContainText(locale==='en'?String(price):({'42':'٤٢','54':'٥٤','50':'٥٠','56':'٥٦'}[price]));
 await dialog.getByRole('button',{name:c.addOrder}).click();const order=await receipt(locale);expect(order.lines[0].unitPrice).toBe(price);details.push(`${locale}/${id}: Triple +${delta}, charged ${price}`);
 // Add default and remove all enabled default toppings on the second copy.
 await open('burgers',locale);await card(id).getByRole('button').last().click();await card(id).getByRole('button').first().click();dialog=page.getByRole('dialog');const removed=[];
 for(const toggle of await dialog.getByRole('switch').all()){if(await toggle.getAttribute('aria-checked')==='true'){removed.push(await toggle.getAttribute('aria-label'));await toggle.click();}}
 await dialog.getByRole('button',{name:c.addOrder}).click();const rows=page.getByRole('complementary').getByRole('listitem');await expect(rows).toHaveCount(2);
 for(const label of removed){await expect(rows.nth(1)).toContainText(c.without+label);await expect(rows.nth(0)).not.toContainText(c.without+label);}
 await receipt(locale);for(const label of removed)await expect(page.locator('.ob-kiosk__receipt-card')).toContainText(c.without+label);
 details.push(`${locale}/${id}: retained removals ${removed.join(', ')}`);if(id==='classic_smash')await shot(`burger-removals-${locale}`);
 }
 return details;
});
await scenario('Quick-add Matcha at its displayed SAR 25 and customise oat milk plus an extra shot for SAR 30 in both locales',async()=>{
 const details=[];
 for(const locale of ['en','ar']){
 await open('cafe',locale);await expect(card('matcha').locator('.ob-kiosk-card__price')).toContainText(locale==='en'?'25':'٢٥');await card('matcha').getByRole('button').last().click();let order=await receipt(locale);expect(order.totals).toEqual({itemCount:1,subtotal:25,vat:3.75,total:28.75});
 await open('cafe',locale);await card('matcha').getByRole('button').first().click();const dialog=page.getByRole('dialog');await dialog.getByRole('radio',{name:locale==='en'?/^Extra shot/:/^شوت إضافي/}).click();await dialog.getByRole('button',{name:copy[locale].addOrder}).click();order=await receipt(locale);expect(order.totals).toEqual({itemCount:1,subtotal:30,vat:4.5,total:34.5});await shot(`cafe-checkout-${locale}`);details.push({locale,quickAdd:28.75,custom:order});
 }return details;
});
await scenario('Toggle Cantina dietary/allergen filters, inspect incompatible dishes, and retain removed tortillas through checkout in both locales',async()=>{
 const details=[];
 for(const locale of ['en','ar']){
 await open('cantina',locale);const halal=page.getByRole('button',{name:locale==='en'?'Halal':'حلال',exact:true});await expect(halal).toHaveAttribute('aria-pressed','true');await expect(card('birria_tacos')).toHaveAttribute('data-excluded','true');await expect(card('tres_leches')).toHaveAttribute('data-excluded','true');
 const nuts=page.getByRole('button',{name:locale==='en'?'No nuts':'بدون مكسرات',exact:true});await nuts.click();await expect(nuts).toHaveAttribute('aria-pressed','true');await expect(card('mole_poblano')).toHaveAttribute('data-excluded','true');await expect(card('mole_poblano')).toContainText(locale==='en'?'Contains nuts':'يحتوي على مكسرات');await expect(card('guacamole')).not.toHaveAttribute('data-excluded','true');
 await halal.click();await expect(card('birria_tacos')).not.toHaveAttribute('data-excluded','true');await expect(card('tres_leches')).not.toHaveAttribute('data-excluded','true');await shot(`cantina-filters-${locale}`);
 await nuts.click();await card('mole_poblano').getByRole('button').last().click();await card('mole_poblano').getByRole('button').first().click();const dialog=page.getByRole('dialog');const tortilla=locale==='en'?'Extra corn tortillas':'تورتيلا ذرة إضافية';await dialog.getByRole('switch',{name:tortilla,exact:true}).click();await dialog.getByRole('button',{name:copy[locale].addOrder}).click();await expect(page.getByRole('complementary').getByRole('listitem')).toHaveCount(2);await expect(page.getByRole('complementary')).toContainText(copy[locale].without+tortilla);const order=await receipt(locale);expect(order.totals).toEqual({itemCount:2,subtotal:136,vat:20.4,total:156.4});await expect(page.locator('.ob-kiosk__receipt-card')).toContainText(copy[locale].without+tortilla);await shot(`cantina-checkout-${locale}`);details.push({locale,order});
 }return details;
});
await scenario('Merge identical items, change quantities by keyboard, remove to empty with checkout disabled, then confirm 15% VAT and start a fresh local order',async()=>{
 await open();const checkout=page.getByRole('button',{name:'Place order',exact:true});await expect(checkout).toBeDisabled();await card('classic_smash').getByRole('button',{name:'Add Classic Smash'}).click();await card('classic_smash').getByRole('button',{name:'Add Classic Smash'}).click();let rows=page.getByRole('complementary').getByRole('listitem');await expect(rows).toHaveCount(1);await expect(rows.first().locator('.ob-kiosk__qty-val')).toHaveText('2');
 const plus=page.getByRole('button',{name:'Increase Classic Smash quantity'});await plus.focus();await page.keyboard.press('Enter');await expect(rows.first().locator('.ob-kiosk__qty-val')).toHaveText('3');const minus=page.getByRole('button',{name:'Decrease Classic Smash quantity'});for(let i=0;i<3;i++){await minus.focus();await page.keyboard.press('Space');}await expect(rows).toHaveCount(0);await expect(checkout).toBeDisabled();
 await card('classic_smash').getByRole('button',{name:'Add Classic Smash'}).click();await card('truffle_swiss').getByRole('button',{name:'Add Truffle Swiss'}).click();await page.getByRole('radio',{name:'Sides',exact:true}).focus();await page.keyboard.press('Space');await expect(card('fries')).toBeVisible();await card('fries').getByRole('button').click();await page.getByRole('radio',{name:'Sides',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('radio',{name:'Drinks',exact:true})).toHaveAttribute('aria-checked','true');await card('cola').getByRole('button').click();
 const summary=page.getByRole('complementary');await expect(summary).toContainText('99');await expect(summary).toContainText('14.85');await expect(summary).toContainText('113.85');await shot('order-vat-totals');const order=await receipt();expect(order.totals).toEqual({itemCount:4,subtotal:99,vat:14.85,total:113.85});await shot('burgers-checkout');await page.getByRole('button',{name:'Start new order',exact:true}).click();await expect(page.getByRole('complementary').getByRole('listitem')).toHaveCount(0);await expect(checkout).toBeDisabled();expect(errors).toEqual([]);expect(external).toEqual([]);return order;
});
}finally{await writeFile(`${out}/live-results.json`,JSON.stringify({surface:'Real MenuKiosk mounted with React/Vite at localhost:5196; synthetic empty and seeded demo orders',oracle:'Task 006/D58, accepted R1/R2, worked totals: SAR99 +15%=113.85; Matcha25/30; Triple42/54/50/56',results,errors,external},null,2));await context.close();await browser.close();}
if(results.some(r=>r.result==='fail'))process.exitCode=1;
