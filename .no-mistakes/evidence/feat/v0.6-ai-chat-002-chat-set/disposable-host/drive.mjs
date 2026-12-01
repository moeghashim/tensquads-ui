import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RGH9PRDY1CP3386HQVVJ9C';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1100,height:1100}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const log=[];
const record=(name,details)=>log.push({name,details});
async function shot(name){await page.screenshot({path:evidence+'/'+name+'.png',fullPage:true})}
try{
 await page.goto('http://127.0.0.1:5195');
 const f=page.getByRole('region',{name:'Controlled feedback'});
 await expect(f.getByRole('textbox')).toBeVisible();
 await f.getByRole('textbox').fill('Discard draft');
 await page.getByRole('button',{name:'Set up',exact:true}).click();
 await expect(f.getByRole('textbox')).toHaveCount(0);
 await page.getByRole('button',{name:'Set down',exact:true}).click();
 await expect(f.getByRole('textbox')).toHaveValue('');
 await page.getByRole('button',{name:'Accept changes: true'}).click();
 await f.getByRole('textbox').fill('Preserve owner draft');
 await f.getByRole('button',{name:'Helpful',exact:true}).click();
 await expect(f.getByRole('textbox')).toHaveValue('Preserve owner draft');
 await expect(f.getByRole('button',{name:'Not helpful',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Accept changes: false'}).click();
 await f.getByRole('textbox').fill('  First note  ');
 await f.getByRole('button',{name:'Send feedback'}).click();
 await expect(f.getByRole('textbox')).toBeDisabled();
 await expect(f.getByRole('button',{name:'Send feedback'})).toBeDisabled();
 // Pressing Enter and submitting the form again must not duplicate a pending request.
 await f.locator('form').evaluate(el=>el.requestSubmit());
 await expect(f.locator('output')).toHaveText('["First note"]');
 await shot('feedback-pending');
 await page.getByRole('button',{name:'Resolve oldest'}).click();
 await expect(f.getByRole('textbox')).toHaveCount(0);
 await expect(f.locator('[data-slot="feedback-saved"]')).toHaveText('Feedback recorded');
 await page.getByRole('button',{name:'Set null'}).click();
 await expect(f.locator('[data-slot="feedback-saved"]')).toHaveCount(0);
 await page.getByRole('button',{name:'Set down',exact:true}).click();
 await expect(f.getByRole('textbox')).toHaveValue('');
 record('Controlled Feedback resets and respects owner', 'Initial down opens note; up/null remove drawer; returning down clears draft and saved status; rejected rating change retains draft.');
 // Cancel A then reopen B while A remains pending.
 await f.getByRole('textbox').fill('Note A');
 await f.getByRole('button',{name:'Send feedback'}).click();
 await f.getByRole('button',{name:'Cancel'}).click();
 await f.getByRole('button',{name:'Not helpful',exact:true}).click();
 await f.getByRole('button',{name:'Not helpful',exact:true}).click();
 await f.getByRole('textbox').fill('Note B');
 await page.getByRole('button',{name:'Resolve latest'}).click();
 await expect(f.getByRole('textbox')).toHaveValue('Note B');
 await expect(f.locator('[data-slot="feedback-saved"]')).toHaveCount(0);
 await shot('feedback-stale-completion');
 // Rejection paths and retry preserve entered note.
 for(const mode of ['reject','throw']){
  await page.getByRole('button',{name:'Mode '+mode,exact:true}).click();
  await f.getByRole('button',{name:'Send feedback'}).click();
  await expect(f.getByRole('textbox')).toBeEnabled();
  await expect(f.getByRole('textbox')).toHaveValue('Note B');
  await expect(f.locator('[data-slot="feedback-saved"]')).toHaveCount(0);
 }
 await page.getByRole('button',{name:'Mode pending',exact:true}).click();
 await f.getByRole('button',{name:'Send feedback'}).click();
 await page.getByRole('button',{name:'Resolve latest'}).click();
 await expect(f.locator('[data-slot="feedback-saved"]')).toHaveText('Feedback recorded');
 record('Pending, canceled and rejected Feedback submissions', {submissions:await f.locator('output').textContent(), duplicateBlocked:true, staleResultIgnored:true, rejectionDraftRetained:true,retrySaved:true});
 const disabled=page.getByRole('region',{name:'Disabled prompts'});
 for(const b of await disabled.getByRole('button').all())await expect(b).toBeDisabled();
 await expect(page.getByRole('region',{name:'OpenUI controls'}).locator('output')).toHaveText('[]');
 record('Disabled prompt controls', 'Both disabled suggestion and starter controls are disabled and emit no action.');
 const sources=page.getByRole('region',{name:'Citation destinations'});
 await sources.getByRole('button',{name:'Source 7'}).click();
 let dialog=page.getByRole('dialog',{name:'Unsafe destination'});
 await expect(dialog).toBeVisible();await expect(dialog.getByRole('link')).toHaveCount(0);
 await page.keyboard.press('Escape');
 await sources.getByRole('button',{name:'Source 8'}).click();
 dialog=page.getByRole('dialog',{name:'Safe destination'});
 await expect(dialog.getByRole('link')).toHaveAttribute('href','https://example.com/source');
 await expect(dialog.getByRole('link')).toHaveAttribute('target','_blank');
 await shot('citation-safe-link');
 await page.keyboard.press('Escape');
 record('Citation unsafe destination guard','javascript: destination produces no link; https: destination remains navigable in a separate tab.');
 for(const locale of ['en','ar']){
  await page.goto('http://127.0.0.1:5195/?locale='+locale);
  const ui=page.getByRole('region',{name:'OpenUI controls'});
  await ui.getByRole('button',{name:'Choose suggestion',exact:true}).click();
  await ui.getByRole('button',{name:'Choose starter',exact:false}).click();
  const actions=JSON.parse(await ui.locator('output').textContent());
  expect(actions).toHaveLength(2);
  expect(actions[0]).toMatchObject({type:'suggestion',formName:'Suggestions',humanFriendlyMessage:'Inspect delayed orders'});
  expect(actions[1]).toMatchObject({type:'starter',formName:'StarterCards',humanFriendlyMessage:'Inspect weekly revenue'});
  await ui.getByRole('button',{name:'Streaming: false'}).click();
  await expect(ui.getByRole('button',{name:'Choose suggestion',exact:true})).toBeDisabled();
  await expect(ui.getByRole('button',{name:'Choose starter',exact:false})).toBeDisabled();
  await ui.getByRole('button',{name:'Streaming: true'}).click();
  await ui.getByRole('button',{name:'Locked: false'}).click();
  await expect(ui.getByRole('button',{name:'Choose suggestion',exact:true})).toBeDisabled();
  await expect(ui.getByRole('button',{name:'Choose starter',exact:false})).toBeDisabled();
  await shot('openui-locked-'+locale);
  record('OpenUI '+locale+' actions and locks',{actions,streamingDisabled:true,lockedDisabled:true});
 }
 // On the real gallery, inspect actual running animations for no translation under reduced motion,
 // and opposite inline direction in normal English vs Arabic.
 for(const reduced of ['no-preference','reduce']){
  for(const locale of ['en','ar']){
   await page.emulateMedia({reducedMotion:reduced});
   await page.goto('http://127.0.0.1:5194/components/BranchSwitcher?locale='+locale+'&dir='+(locale==='ar'?'rtl':'ltr')+'&theme=light');
   const group=page.getByRole('group',{name:locale==='en'?'Reply versions':'نسخ الرد'}).first();
   await expect(async()=>{
    if(!(await group.textContent()).includes(locale==='en'?'3 of 3':'٣ من ٣'))await group.getByRole('button',{name:locale==='en'?'Next version':'النسخة التالية'}).click();
    await expect(group).toContainText(locale==='en'?'3 of 3':'٣ من ٣');
   }).toPass();
   const frames=await page.locator('[data-slot="branch-content"]').first().evaluate(el=>{
    const animation=el.getAnimations()[0];
    if(!animation)return null;
    animation.pause();animation.currentTime=0;
    return {frames:animation.effect.getKeyframes(),translate:getComputedStyle(el).translate};
   });
   expect(frames).not.toBeNull();
   const x=parseFloat(frames.translate);
   if(reduced==='reduce')expect(x).toBe(0);
   else if(locale==='en')expect(x).toBeGreaterThan(0);else expect(x).toBeLessThan(0);
   record('Branch motion '+locale+' '+reduced,frames);
  }
 }
 expect(errors).toEqual([]);
 await writeFile(evidence+'/chat-contract-transcript.json',JSON.stringify({result:'pass',log,browserErrors:errors},null,2));
 console.log(JSON.stringify(log,null,2));
} catch(error){
 await shot('contract-failure');
 await writeFile(evidence+'/chat-contract-transcript.json',JSON.stringify({result:'fail',log,error:String(error),browserErrors:errors},null,2));
 throw error;
}finally{await browser.close()}
