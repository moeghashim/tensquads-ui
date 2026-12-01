import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RGH9PRDY1CP3386HQVVJ9C';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1100,height:1000}});
const results=[]; const errors=[];page.on('pageerror',e=>errors.push(e.message));
async function scenario(name,fn){try{await fn();results.push({name,result:'pass'});}catch(e){results.push({name,result:'fail',error:String(e)});}}
const shot=n=>page.screenshot({path:`${evidence}/round2-${n}.png`,fullPage:true});
try{
 await page.goto('http://127.0.0.1:28432/');
 await expect(page.getByRole('heading',{level:1})).toBeVisible();
 const feedback=page.getByRole('region',{name:'Controlled feedback'}), input=feedback.getByRole('textbox'), send=feedback.getByRole('button',{name:'Send feedback'});
 const host=v=>feedback.getByRole('button',{name:`Host ${v}`,exact:true}).click();
 const saved=feedback.getByRole('status');
 await scenario('Controlled down initializes its drawer; host changes reset draft and saved state; rejected changes preserve draft',async()=>{
  await expect(input).toHaveValue('');
  for(const value of ['up','clear']){
   await input.fill('Old draft');await host(value);await expect(input).toHaveCount(0);await host('down');await expect(input).toHaveValue('');await expect(saved).toHaveCount(0);
  }
  await input.fill('Keep this draft');await feedback.getByRole('button',{name:'Toggle host acceptance'}).click();await feedback.getByRole('button',{name:'Helpful',exact:true}).click();await expect(input).toHaveValue('Keep this draft');await feedback.getByRole('button',{name:'Toggle host acceptance'}).click();
  await shot('feedback-controlled');
 });
 await scenario('Pending feedback blocks duplicate submissions; canceled completion cannot overwrite a new note',async()=>{
  await input.fill('  Note A  ');await send.click();await expect(input).toBeDisabled();await expect(send).toBeDisabled();
  await input.evaluate(el=>el.form.requestSubmit());await expect(feedback.getByTestId('sent')).toHaveText('["Note A"]');
  await shot('feedback-pending');
  await feedback.getByRole('button',{name:'Cancel',exact:true}).click();await host('clear');await host('down');await input.fill('Note B');await page.evaluate(()=>window.settle(0));await expect(input).toHaveValue('Note B');await expect(saved).toHaveCount(0);await expect(send).toBeEnabled();
  await shot('feedback-canceled-late-result');
  await send.click();await page.evaluate(()=>window.settle(1));await expect(saved).toHaveText('Feedback recorded');await expect(input).toHaveCount(0);
  await host('up');await host('down');await expect(input).toHaveValue('');await expect(saved).toHaveCount(0);
 });
 await scenario('Rejected feedback retains draft for retry; controlled rating changes invalidate old completion',async()=>{
  await input.fill('Retry this note');await send.click();await page.evaluate(()=>window.settle(2,true));await expect(input).toBeEnabled();await expect(input).toHaveValue('Retry this note');await expect(saved).toHaveCount(0);
  await shot('feedback-rejection-retry');
  await send.click();await host('up');await host('down');await input.fill('New controlled draft');await page.evaluate(()=>window.settle(3));await expect(input).toHaveValue('New controlled draft');await expect(saved).toHaveCount(0);
  await send.click();await page.evaluate(()=>window.settle(4));await expect(saved).toHaveText('Feedback recorded');
  await expect(feedback.getByTestId('sent')).toHaveText('["Note A","Note B","Retry this note","Retry this note","New controlled draft"]');
 });
 await scenario('OpenUI prompts emit independent D23 actions and block interaction while streaming or locked',async()=>{
  const ui=page.getByRole('region',{name:'OpenUI integration'});const suggestion=ui.getByRole('button',{name:'Review stock'}), starter=ui.getByRole('button',{name:/Review revenue/});
  await expect(suggestion).toBeEnabled();await suggestion.press('Enter');await starter.press('Space');
  const actions=JSON.parse(await ui.getByTestId('actions').innerText());
  expect(actions).toHaveLength(2);expect(actions[0]).toMatchObject({type:'suggestion',formName:'Suggestions',humanFriendlyMessage:'Check Riyadh stock',params:{label:'Review stock',prompt:'Check Riyadh stock'}});expect(actions[1]).toMatchObject({type:'starter',formName:'StarterCards',humanFriendlyMessage:'Compare weekly revenue',params:{title:'Review revenue',prompt:'Compare weekly revenue'}});
  for(const mode of ['streaming','locked']){await ui.getByRole('button',{name:`Toggle ${mode}`}).click();await expect(suggestion).toBeDisabled();await expect(starter).toBeDisabled();await suggestion.evaluate(el=>el.click());expect(JSON.parse(await ui.getByTestId('actions').innerText())).toHaveLength(2);await shot(`openui-${mode}`);await ui.getByRole('button',{name:`Toggle ${mode}`}).click();await expect(suggestion).toBeEnabled();}
 });
 await scenario('Unsafe Citation destinations produce no navigable link; disabled local prompts and branch controls reject activation',async()=>{
  const unsafe=page.getByRole('region',{name:'Unsafe citation'});await unsafe.getByRole('button',{name:'Source 9'}).click();const dialog=page.getByRole('dialog',{name:'Unsafe source'});await expect(dialog).toBeVisible();await expect(dialog.getByRole('link')).toHaveCount(0);await expect(unsafe.getByRole('link')).toHaveCount(0);await shot('citation-unsafe-destination');await page.keyboard.press('Escape');
  const disabled=page.getByRole('region',{name:'Disabled prompts'});for(const button of await disabled.getByRole('button').all())await expect(button).toBeDisabled();
 });
 await scenario('Reduced-motion source popover and branch content render without directional movement',async()=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Host clear',exact:true}).click();const content=page.locator('[data-slot="branch-content"]');await expect(content).toBeVisible();const animations=await content.evaluate(el=>el.getAnimations().map(a=>a.effect.getKeyframes()));expect(animations.flat().every(f=>!f.transform||f.transform==='none')).toBe(true);
  await page.getByRole('button',{name:'Source 9'}).click();await expect(page.getByRole('dialog',{name:'Unsafe source'})).toBeVisible();await shot('reduced-motion');await page.keyboard.press('Escape');expect(errors).toEqual([]);
 });
}finally{await fs.writeFile(`${evidence}/round2-integration-results.json`,JSON.stringify({surface:'Real React library and OpenUI runtime in local Vite host; synthetic controlled state and deferred host callbacks',results,errors},null,2));await browser.close();}
console.log(JSON.stringify(results,null,2));if(results.some(r=>r.result==='fail'))process.exitCode=1;
