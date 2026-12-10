import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9ERQ5ARXVS3RNMVBXQNGVDH';
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1200,height:900},colorScheme:'light'});
const page=await context.newPage();
const results=[];const errors=[];page.on('pageerror',error=>errors.push(error.message));
async function scenario(name,run){try{await run();results.push({name,result:'pass'});}catch(e){results.push({name,result:'fail',error:e.stack});await page.screenshot({path:`${evidence}/failure-${results.length}.png`,fullPage:true,animations:"disabled"});}await writeFile(`${evidence}/live-results.json`,JSON.stringify({results,errors},null,2));}
async function host(mode){await page.goto(`http://127.0.0.1:5198/?mode=${mode}`);await expect(page.getByRole('button',{name:'Use this',exact:true})).toBeVisible();}
const button=()=>page.getByRole('button',{name:'Use this',exact:true});
const badge=()=>page.locator('[data-slot="insight-card-applied"]');
async function snapshot(label){const state=await page.evaluate(()=>({snapshot:window.agent.snapshot(),calls:window.calls,policy:window.seen}));await writeFile(`${evidence}/${label}.json`,JSON.stringify(state,null,2));return state;}
await scenario('Gallery pointer and keyboard toggle, stable accessible name and controlled state',async()=>{
 await page.goto('http://127.0.0.1:5197/components/InsightCard?frame=true&locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await page.evaluate(()=>document.fonts.ready);
 const cards=page.locator('[data-slot="insight-card"]');const first=cards.nth(0).getByRole('button',{name:'Use this',exact:true});
 await expect(first).toHaveAttribute('aria-pressed','false');await page.screenshot({path:`${evidence}/gallery-unapplied.png`,fullPage:true,animations:"disabled"});
 await first.click();await expect(first).toHaveAttribute('aria-pressed','true');await expect(cards.nth(0).locator('[data-slot="insight-card-applied"]')).toHaveText('Used');
 await expect(cards.nth(0)).toHaveAttribute('data-applied','true');await page.screenshot({path:`${evidence}/gallery-applied.png`,fullPage:true,animations:"disabled"});
 await first.press('Space');await expect(first).toHaveAttribute('aria-pressed','false');await expect(first).toBeFocused();
 await first.press('Enter');await expect(first).toHaveAttribute('aria-pressed','true');await expect(first).toHaveAccessibleName('Use this');
 const controlled=cards.nth(1).getByRole('button',{name:'Use this',exact:true});await expect(controlled).toHaveAttribute('aria-pressed','true');
 await controlled.click();await expect(controlled).toHaveAttribute('aria-pressed','false');await controlled.press('Enter');await expect(controlled).toHaveAttribute('aria-pressed','true');
 await expect(cards.nth(0).locator('[aria-live], [role="status"]')).toHaveCount(0);
});
await scenario('Real SDK agent discovers local consumer Toggle and applies/unapplies without confirmation',async()=>{
 await host('normal');let state=await snapshot('agent-before');const entry=state.snapshot.find(e=>e.component==='toggle'&&e.label==='Use this');expect(entry).toBeTruthy();expect(entry.pressed).toBe(false);expect(entry.actions).toContain('setPressed');
 for(const next of [true,false]){
 const result=await page.evaluate(next=>window.agent.act({steps:[{ref:'Use this',action:'setPressed',args:[next]}]}),next);expect(result.ok,JSON.stringify(result)).toBe(true);await expect(button()).toHaveAttribute('aria-pressed',String(next));await expect(badge()).toHaveCount(next?1:0);
 }
 state=await snapshot('agent-after');expect(state.calls).toEqual([true,false]);expect(state.policy).toHaveLength(2);for(const step of state.policy)expect(step.confirm).toBeUndefined();
 await page.evaluate(()=>window.agent.act({steps:[{ref:'Use this',action:'setPressed',args:[true]}]}));await expect(button()).toHaveAttribute('aria-pressed','true');await page.screenshot({path:`${evidence}/agent-applied.png`,fullPage:true,animations:"disabled"});
});
await scenario('Local consumer rejects disabled/vetoed changes, waits for async host, and preserves controlled authority',async()=>{
 for(const mode of ['disabled','veto','locked']){
 await host(mode);
 if(mode==='disabled'){await expect(button()).toBeDisabled();await button().press('Enter');}
 else await button().click();
 await expect(button()).toHaveAttribute('aria-pressed','false');
 await page.evaluate(()=>window.agent.act({steps:[{ref:'Use this',action:'setPressed',args:[true]}]}));
 await expect(button()).toHaveAttribute('aria-pressed','false');await expect(badge()).toHaveCount(0);
 const state=await snapshot(`guard-${mode}`);expect(state.calls).toEqual(mode==='disabled'?[]:[true,true]);
 }
 await host('controlled');await button().click();await expect(button()).toHaveAttribute('aria-pressed','true');await button().press('Space');await expect(button()).toHaveAttribute('aria-pressed','false');
 await host('default');await expect(button()).toHaveAttribute('aria-pressed','true');await button().click();await expect(button()).toHaveAttribute('aria-pressed','false');
 for(const outcome of [false,'reject',true]){
 await host('async');await button().click();await expect(button()).toBeDisabled();await expect(button()).toHaveAttribute('aria-pressed','false');
 await page.evaluate(()=>window.agent.act({steps:[{ref:'Use this',action:'setPressed',args:[true]}]}));expect(await page.evaluate(()=>window.calls)).toEqual([true]);
 if(outcome===false)await page.screenshot({path:`${evidence}/async-pending.png`,fullPage:true,animations:"disabled"});
 await page.evaluate(value=>window.finish(value),outcome);await expect(button()).toBeEnabled();await expect(button()).toHaveAttribute('aria-pressed',String(outcome===true));await snapshot(`async-${outcome}`);
 }
});
await scenario('OpenUI local action turns and streaming guard; mobile English/Arabic light/dark rendering',async()=>{
 await host('streaming');await expect(button()).toBeDisabled();await page.evaluate(()=>window.agent.act({steps:[{ref:'Use this',action:'setPressed',args:[true]}]}));expect(await page.evaluate(()=>window.calls)).toEqual([]);await page.evaluate(()=>window.endStream());await expect(button()).toBeEnabled();
 await host('openui');for(const next of [true,false]){await button().click();await expect(button()).toHaveAttribute('aria-pressed',String(next));}
 const state=await snapshot('openui-actions');expect(state.calls.map(e=>({type:e.type,params:e.params,formName:e.formName}))).toEqual([true,false].map(applied=>({type:'InsightCardAction',params:{title:'Local synthetic market gap',applied},formName:'InsightCard'})));
 await page.screenshot({path:`${evidence}/openui-action-turns.png`,fullPage:true,animations:"disabled"});
 await page.setViewportSize({width:390,height:844});
 for(const locale of ['en','ar'])for(const theme of ['light','dark']){
 await page.goto(`http://127.0.0.1:5197/components/InsightCard?frame=true&locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await page.evaluate(()=>document.fonts.ready);
 const card=page.locator('[data-slot="insight-card"]').first();const action=card.getByRole('button',{name:locale==='ar'?'استخدم هذا':'Use this',exact:true});await action.click();await expect(action).toHaveAttribute('aria-pressed','true');await expect(card.locator('[data-slot="insight-card-applied"]')).toHaveText(locale==='ar'?'مُعتمد':'Used');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);await page.screenshot({path:`${evidence}/mobile-${locale}-${theme}.png`,fullPage:true,animations:"disabled"});
 }
});
await browser.close();
console.log(JSON.stringify({results,errors},null,2));
if(results.some(r=>r.result==='fail'))process.exitCode=1;
