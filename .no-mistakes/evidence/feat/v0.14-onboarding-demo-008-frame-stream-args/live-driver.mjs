import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9D8FVEFSZJP48RCE6X9696Q';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const log=[];
const pageErrors=[];
page.on('pageerror',e=>pageErrors.push(e.message));
const frame=page.locator('[data-slot="website-build-frame"]');
const content=page.locator('[data-slot="website-build-frame-content"]');
async function state(step){
 const result=await frame.evaluateAll(es=>es.map(e=>({device:e.dataset.device,locale:e.dataset.frameLocale,status:e.dataset.status,contentLanguage:e.querySelector('[data-slot="website-build-frame-content"]').lang,contentDirection:e.querySelector('[data-slot="website-build-frame-content"]').dir,radios:[...e.querySelectorAll('[role="radio"]')].map(r=>({label:r.textContent,checked:r.getAttribute('aria-checked')}))})));
 log.push({step,rendered:result});console.log(JSON.stringify(log.at(-1)));
}
async function apply(stream){await page.getByRole('textbox',{name:'Stream input'}).fill(stream);await page.getByRole('button',{name:'Apply chunk',exact:true}).click();}
async function check(device,locale){await expect(frame).toHaveAttribute('data-device',device);await expect(frame).toHaveAttribute('data-frame-locale',locale);await expect(content).toHaveAttribute('lang',locale);await expect(content).toHaveAttribute('dir',locale==='ar'?'rtl':'ltr');await expect(page.getByLabel('Renderer errors')).toHaveText('[]');}
async function capture(name){await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true,animations:'disabled'});}
const sections=[{id:'hero',tag:'Demo research: late opening',title:'Night Garden — open late',body:'Synthetic sample site. Open until 3 am.',why:'Demo research found an unmet need for late dining.',state:'done',variant:'hero'},{id:'menu',tag:'Demo research: value',title:'A focused menu',body:'Classic meal SAR 34.',why:'Demo research suggests a simple menu.',state:'building'}];
const prefix=`root = WebsiteBuildFrame("night-garden.example", ${JSON.stringify(sections)}`;
let failed=false;
try{
 await page.goto('http://127.0.0.1:5187');
 await expect(page.getByRole('heading',{name:'WebsiteBuildFrame — local stream host'})).toBeVisible();
 await apply('root = WebsiteBuildFrame("night-garden.example", [{"id":"hero"');
 await expect(frame).toHaveCount(0);await state('Incomplete first section: no broken frame');
 await apply(prefix);await check('desktop','en');await state('Sections arrive first: desktop English defaults');
 await apply(`${prefix}, "mob`);await check('desktop','en');await state('Partial late device: prior frame retained');
 await apply(`${prefix}, "mobile"`);await check('mobile','en');await state('Late device alone: mobile applies');
 await apply(`${prefix}, "mobile", "a`);await check('mobile','en');await state('Partial late locale: mobile frame retained');
 await apply(`${prefix}, "mobile", "ar"`);await check('mobile','ar');
 await expect(frame.getByRole('radio',{name:'Mobile',exact:true})).toHaveAttribute('aria-checked','true');
 await expect(frame.getByText('Build steps',{exact:true})).toBeVisible();
 await state('Late Arabic site language: RTL content and English controls');await capture('01-late-mobile-arabic-english-controls');
 await frame.getByRole('radio',{name:'Desktop',exact:true}).click();
 await frame.getByRole('radio',{name:'English',exact:true}).click();await check('desktop','en');
 await frame.locator('[data-section-id="hero"] [data-slot="accordion-trigger"]').click();
 await expect(frame.locator('[data-slot="website-build-frame-why"]')).toContainText('Demo research found');
 const original=await frame.elementHandle();
 for(const [suffix,status,streaming] of [[', "rea','building',true],[', "ready"','ready',true],[', "ready", "ang','ready',true],[', "ready", "angkor", true)','ready',false]]){
  await apply(`${prefix}, "mobile", "ar"${suffix}`);
  await page.getByRole('checkbox',{name:'Streaming',exact:true}).setChecked(streaming);await check('desktop','en');
  await expect(frame).toHaveAttribute('data-status',status);
  if(!await frame.evaluate((node,old)=>node===old,original))throw Error('Frame remounted during unchanged stream arguments');
  await expect(frame.locator('[data-slot="website-build-frame-why"]')).toContainText('Demo research found');
  await expect(frame.getByRole('radio',{name:'Desktop',exact:true})).toHaveAttribute('aria-checked','true');
  await expect(frame.getByRole('radio',{name:'English',exact:true})).toHaveAttribute('aria-checked','true');
  await state(`Reader retains Desktop/English and open why note after ${suffix}`);
  if(suffix===', "rea')await capture('02-reader-choices-during-partial-status');
 }
 await capture('03-reader-choices-after-stream-completes');
 // A changed streamed default must still take control after the reader has interacted.
 await apply(`${prefix}, "desktop", "ar", "ready", "angkor", true)`);await check('desktop','ar');await state('A changed streamed device remounts with the streamed site locale');
 await page.getByRole('combobox',{name:'Page locale'}).selectOption('ar');
 await apply(`${prefix}, "mobile", "en", "ready", "angkor", true)`);await check('mobile','en');
 await expect(frame.getByRole('radio',{name:'الجوال',exact:true})).toHaveAttribute('aria-checked','true');
 await expect(frame.getByText('خطوات البناء',{exact:true})).toBeVisible();
 await state('Arabic page, English framed site: Arabic control labels and LTR site content');await capture('04-arabic-controls-english-site');
 await page.getByRole('combobox',{name:'Page locale'}).selectOption('en');
 await page.getByRole('button',{name:'English fixture',exact:true}).click();await check('desktop','en');
 await expect(frame).toContainText('Crisp smash burgers');await state('Existing English OpenUI fixture renders');
 await page.getByRole('combobox',{name:'Page locale'}).selectOption('ar');
 await page.getByRole('button',{name:'Arabic fixture',exact:true}).click();await check('desktop','ar');
 await expect(frame).toContainText('برجر سماش');await state('Existing Arabic OpenUI fixture renders');
 await capture('05-arabic-fixture');
 if(pageErrors.length)throw Error(JSON.stringify(pageErrors));
 console.log('All live scenarios completed.');
}catch(error){failed=true;log.push({error:String(error),pageErrors});console.error(error);await capture('failure').catch(()=>{});}
finally{await writeFile(`${evidence}/live-stream-transcript.json`,JSON.stringify({surface:'Local Vite consumer of real TensquadsRenderer, synthetic OpenUI input',log,pageErrors},null,2));await browser.close();}
if(failed)process.exitCode=1;
