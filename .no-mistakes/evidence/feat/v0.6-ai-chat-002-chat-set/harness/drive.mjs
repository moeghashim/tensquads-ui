import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RJE5JEX07NKPE3Z5AX341Q';
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1000,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));const results=[];
async function scenario(name,fn){try{await page.goto('http://127.0.0.1:5198');await expect(page.getByRole('heading',{name:'Local chat-set contract exercise'})).toBeVisible();await fn();results.push({name,result:'pass'});}catch(e){results.push({name,result:'fail',error:e.message});await page.screenshot({path:`${evidence}/failure-${results.length}.png`,fullPage:true});}console.log(JSON.stringify(results.at(-1)));}
const feedback=()=>page.getByRole('region',{name:'Controlled feedback'});
const input=()=>feedback().getByRole('textbox');const send=()=>feedback().getByRole('button',{name:'Send feedback'});
try{
await scenario('Controlled Feedback initial down, rejected host changes and effective-rating resets',async()=>{
 await expect(input()).toHaveValue('');await input().fill('Keep this draft');await feedback().getByRole('button',{name:'Helpful',exact:true}).click();await expect(input()).toHaveValue('Keep this draft');expect(await page.evaluate(()=>window.ratingRequest)).toBe('up');
 await page.evaluate(()=>window.hostRating('up'));await expect(input()).toHaveCount(0);await page.evaluate(()=>window.hostRating('down'));await expect(input()).toHaveValue('');await expect(feedback().getByRole('status')).toHaveCount(0);
 await page.screenshot({path:`${evidence}/controlled-feedback.png`,fullPage:true});
});
await scenario('Pending Feedback blocks duplicate sends, cancellation protects new draft, rejection permits retry',async()=>{
 await input().fill('  Note A  ');await send().click();await expect(input()).toBeDisabled();await expect(send()).toBeDisabled();await page.keyboard.press('Enter');expect(await page.evaluate(()=>window.requests.length)).toBe(1);expect(await page.evaluate(()=>window.requests[0].note)).toBe('Note A');
 await feedback().getByRole('button',{name:'Cancel'}).click();await expect(input()).toHaveCount(0);await page.evaluate(()=>window.hostRating(null));await expect(feedback().getByRole('button',{name:'Not helpful'})).toHaveAttribute('aria-pressed','false');await page.evaluate(()=>window.hostRating('down'));await input().fill('Note B');await page.evaluate(()=>window.requests[0].resolve());await expect(input()).toHaveValue('Note B');await expect(feedback().getByRole('status')).toHaveCount(0);
 await send().click();await page.evaluate(()=>window.requests[1].reject(new Error('Synthetic offline')));await expect(input()).toBeEnabled();await expect(input()).toHaveValue('Note B');await send().click();await page.evaluate(()=>window.requests[2].resolve());await expect(input()).toHaveCount(0);await expect(feedback().getByRole('status')).toHaveText('Feedback recorded');
 await page.screenshot({path:`${evidence}/feedback-retry-success.png`,fullPage:true});
});
await scenario('Controlled BranchSwitcher keeps focus after external boundary changes in LTR and RTL',async()=>{
 for(const rtl of [false,true]){
 await page.evaluate(rtl=>{document.documentElement.dir=rtl?'rtl':'ltr';window.hostBranch(2);},rtl);
 const region=page.getByRole('region',{name:'Controlled branches'});const group=region.getByRole('group');const next=group.getByRole('button',{name:'Next version'});const prev=group.getByRole('button',{name:'Previous version'});
 await expect(group).toContainText('2 of 3');await next.focus();await page.evaluate(()=>window.hostBranch(3));await expect(next).toBeDisabled();await expect(prev).toBeFocused();await page.keyboard.press(rtl?'ArrowRight':'ArrowLeft');await expect(group).toContainText('2 of 3');await page.evaluate(()=>window.hostBranch(1));await expect(next).toBeFocused();await page.keyboard.press(rtl?'ArrowLeft':'ArrowRight');await expect(group).toContainText('2 of 3');
 await next.focus();await page.evaluate(()=>window.hostTotal(2));await expect(prev).toBeFocused();await expect(group).toContainText('2 of 2');await page.evaluate(()=>window.hostTotal(3));
 const outside=region.getByRole('button',{name:'Outside control'});await outside.focus();await page.evaluate(()=>window.hostBranch(3));await expect(outside).toBeFocused();
 }
 await page.screenshot({path:`${evidence}/controlled-branch-rtl.png`,fullPage:true});
});
await scenario('Citation rejects executable destinations and returns keyboard focus on Escape',async()=>{
 const trigger=page.getByRole('region',{name:'Unsafe citation'}).getByRole('button',{name:'Source 1'});await trigger.press('Space');const dialog=page.getByRole('dialog',{name:'Unsafe source'});await expect(dialog).toBeVisible();await expect(dialog.getByRole('link')).toHaveCount(0);expect(await page.evaluate(()=>window.compromised)).toBeUndefined();await page.screenshot({path:`${evidence}/citation-unsafe-url.png`,fullPage:true});await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
});
await scenario('Disabled suggestion and starter prompts cannot dispatch selections',async()=>{
 const buttons=page.getByRole('region',{name:'Disabled prompts'}).getByRole('button');await expect(buttons).toHaveCount(2);for(const button of await buttons.all()){await expect(button).toBeDisabled();await button.click({force:true});}expect(await page.evaluate(()=>window.disabledAction)).toBeUndefined();
});
await scenario('Real OpenUI prompt components emit chosen prompt and obey streaming and host lock',async()=>{
 const region=page.getByRole('region',{name:'OpenUI prompts'});await expect(region.getByRole('button',{name:'Visible suggestion'})).toBeVisible();await expect(region.getByRole('button',{name:'Visible starter'})).toBeVisible();
 await page.evaluate(()=>window.hostStreaming(true));await expect(region.getByRole('button',{name:'Visible suggestion'})).toBeDisabled();await expect(region.getByRole('button',{name:'Visible starter'})).toBeDisabled();await page.evaluate(()=>window.hostStreaming(false));await region.getByRole('button',{name:'Visible suggestion'}).press('Enter');
 const first=JSON.parse(await page.locator('#action').innerText());console.log('suggestion action',JSON.stringify(first));expect(JSON.stringify(first)).toContain('Send chosen suggestion');await expect(region.getByRole('button',{name:'Visible starter'})).toBeDisabled();await page.evaluate(()=>window.hostLocked(false));await expect(region.getByRole('button',{name:'Visible starter'})).toBeEnabled();await region.getByRole('button',{name:'Visible starter'}).press('Space');await expect(page.locator('#action')).toContainText('Send chosen starter');const second=JSON.parse(await page.locator('#action').innerText());console.log('starter action',JSON.stringify(second));expect(JSON.stringify(second)).toContain('Send chosen starter');await expect(region.getByRole('button',{name:'Visible suggestion'})).toBeDisabled();await page.screenshot({path:`${evidence}/openui-action-locked.png`,fullPage:true});
});
await scenario('Reduced-motion preference removes travel while branch changes remain usable',async()=>{
 await page.emulateMedia({reducedMotion:'reduce'});const region=page.getByRole('region',{name:'Controlled branches'});await region.getByRole('button',{name:'Next version'}).press('Enter');await expect(region.getByRole('group')).toContainText('3 of 3');expect(await region.locator('[data-slot="branch-content"]').evaluate(e=>getComputedStyle(e).getPropertyValue('--ts-branch-offset').trim())).toBe('0px');await page.screenshot({path:`${evidence}/reduced-motion-branch.png`,fullPage:true});await page.emulateMedia({reducedMotion:'no-preference'});
});
expect(errors).toEqual([]);
}finally{await writeFile(`${evidence}/live-contract-results.json`,JSON.stringify({results,pageErrors:errors},null,2));await browser.close();}
if(results.some(x=>x.result==='fail'))process.exitCode=1;
