import {test,expect} from '@playwright/test';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
const root=fileURLToPath(new URL('../',import.meta.url));
const evidence='~/.no-mistakes/evidence/01M8RGH9PRDY1CP3386HQVVJ9C';
const require=createRequire(new URL('../apps/preview/package.json',import.meta.url));
const {createServer}=await import(pathToFileURL(require.resolve('vite')).href);
let server:any,url:string;
test.beforeAll(async()=>{server=await createServer({configFile:false,root:root+'.phase-test',cacheDir:root+'.phase-test/vite-cache',server:{host:'127.0.0.1',port:0,fs:{allow:[root]}}});await server.listen();url=server.resolvedUrls.local[0]});
test.afterAll(async()=>{await server?.close()});
for(const locale of ['en','ar']){
 const ar=locale==='ar';
 const down=ar?'غير مفيد':'Not helpful',up=ar?'مفيد':'Helpful',send=ar?'إرسال التقييم':'Send feedback',cancel=ar?'إلغاء':'Cancel';
 test(`Controlled Feedback starts down and resets only on accepted rating changes ${locale}`,async({page})=>{
 await page.goto(url+'?locale='+locale);const area=page.getByRole('region',{name:'Controlled feedback'});const input=area.getByRole('textbox');
 await expect(input).toHaveValue('');await input.fill('Keep draft');await page.getByRole('button',{name:'Toggle accept'}).click();await area.getByRole('button',{name:up,exact:true}).click();await expect(input).toHaveValue('Keep draft');await expect(area.getByRole('button',{name:down,exact:true})).toHaveAttribute('aria-pressed','true');
 for(const change of ['Host up','Host clear']){await page.getByRole('button',{name:change,exact:true}).click();await expect(input).toHaveCount(0);await page.getByRole('button',{name:'Host down',exact:true}).click();await expect(input).toHaveValue('');await expect(area.getByRole('status')).toHaveCount(0);}
 await page.screenshot({path:evidence+`/controlled-${locale}.png`,fullPage:true});
 });
 test(`Pending feedback prevents duplicates, ignores stale completion and permits retry ${locale}`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url+'?locale='+locale);
 const area=page.getByRole('region',{name:'Controlled feedback'}),input=area.getByRole('textbox'),submit=area.getByRole('button',{name:send,exact:true});
 await input.fill('  Note A  ');await submit.click();await expect(input).toBeDisabled();await expect(submit).toBeDisabled();await submit.dispatchEvent('click');await expect(page.getByRole('status',{name:'Notes'})).toHaveText('["Note A"]');
 await area.getByRole('button',{name:cancel,exact:true}).click();await page.getByRole('button',{name:'Host clear',exact:true}).click();await page.getByRole('button',{name:'Host down',exact:true}).click();await input.fill('Note B');await page.getByRole('button',{name:'Resolve',exact:true}).click();await expect(input).toHaveValue('Note B');await expect(area.getByRole('status')).toHaveCount(0);
 await submit.click();await page.getByRole('button',{name:'Reject',exact:true}).click();await expect(input).toBeEnabled();await expect(input).toHaveValue('Note B');await expect(area.getByRole('status')).toHaveCount(0);
 await page.getByRole('button',{name:'Throw mode',exact:true}).click();await submit.click();await expect(input).toHaveValue('Note B');await expect(submit).toBeEnabled();
 await page.getByRole('button',{name:'Pending mode',exact:true}).click();await submit.click();await page.getByRole('button',{name:'Resolve',exact:true}).click();await expect(input).toHaveCount(0);await expect(area.getByRole('status')).toHaveText(ar?'تم حفظ التقييم':'Feedback recorded');expect(errors).toEqual([]);
 await writeFile(evidence+`/async-feedback-${locale}.json`,JSON.stringify({notes:await page.getByRole('status',{name:'Notes'}).textContent(),pageErrors:errors,saved:await area.getByRole('status').textContent()},null,2));await page.screenshot({path:evidence+`/async-feedback-${locale}.png`,fullPage:true});
 });
 test(`OpenUI prompts emit actions and streaming or locked controls reject selection ${locale}`,async({page})=>{
 await page.goto(url+'?locale='+locale);const area=page.getByRole('region',{name:'OpenUI host'});const suggestion=area.getByRole('button',{name:ar?'إعداد مطالبة الشحن':'Draft the carrier claim',exact:true});const starter=area.getByRole('button',{name:ar?/مراجعة إيرادات الأسبوع/:/Review this week's revenue/});
 for(const toggle of ['Toggle streaming','Toggle locked']){await area.getByRole('button',{name:toggle}).click();await expect(suggestion).toBeDisabled();await expect(starter).toBeDisabled();await suggestion.dispatchEvent('click');await starter.dispatchEvent('click');await expect(area.getByRole('status',{name:'Actions'})).toHaveText('[]');await area.getByRole('button',{name:toggle}).click();}
 await suggestion.press('Enter');await starter.press('Space');const actions=JSON.parse((await area.getByRole('status',{name:'Actions'}).textContent())!);expect(actions).toHaveLength(2);expect(actions[0]).toMatchObject({type:'suggestion',formName:'Suggestions',humanFriendlyMessage:ar?'إعداد مطالبة الشحن':'Draft the carrier claim'});expect(actions[1]).toMatchObject({type:'starter',formName:'StarterCards',humanFriendlyMessage:ar?'مراجعة إيرادات الأسبوع':"Review this week's revenue"});await writeFile(evidence+`/openui-actions-${locale}.json`,JSON.stringify(actions,null,2));await page.screenshot({path:evidence+`/openui-${locale}.png`,fullPage:true});
 });
 test(`Disabled controls, unsafe citation and reduced motion remain safe ${locale}`,async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url+'?locale='+locale);const area=page.getByRole('region',{name:'Disabled controls'});for(const button of await area.getByRole('button').all()){await expect(button).toBeDisabled();await button.dispatchEvent('click')}await expect(page.getByRole('status',{name:'Notes'})).toHaveText('[]');
 const source=page.getByRole('region',{name:'Unsafe source'});await source.getByRole('button').press('Enter');await expect(page.getByRole('dialog',{name:'Unsafe source'})).toBeVisible();await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(0);await page.keyboard.press('Escape');
 const content=page.locator('.ts-branch-content');await expect(content).toHaveCSS('--ts-branch-offset','0px');await page.getByRole('group',{name:'Reply versions',exact:true}).last().getByRole('button',{name:'Next version'}).press('Enter');await expect(content).toContainText('Version 3');await page.screenshot({path:evidence+`/safety-reduced-${locale}.png`,fullPage:true});
 });
}
