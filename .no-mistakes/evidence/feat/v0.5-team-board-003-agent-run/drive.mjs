import {chromium, expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RP5KC7YHQ2KZTQKBVEGGW8';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const results=[];
async function scenario(name, fn){try{await fn();results.push({name,result:'pass'});}catch(error){results.push({name,result:'fail',error:String(error)});await page.screenshot({path:`${evidence}/failure-${results.length}.png`,fullPage:true});}}
try {
await scenario('Preview pause, resume, complete steps, ship, secondary action and retry',async()=>{
 for(const locale of ['en','ar']) {
 const ar=locale==='ar';
 await page.goto(`http://127.0.0.1:5283/components/AgentRun?locale=${locale}&dir=${ar?'rtl':'ltr'}&theme=light`);
 const run=page.locator('[data-slot="agent-run"]').first();
 await expect(run.getByRole('progressbar')).toHaveAttribute('aria-valuenow','60');
 await run.getByRole('button',{name:ar?'إيقاف مؤقت':'Pause',exact:true}).click();
 await expect(run).toHaveAttribute('data-state','paused');
 await expect(run).not.toHaveAttribute('aria-busy','true');
 await expect(run.getByRole('progressbar')).toHaveCount(0);
 await run.getByRole('button',{name:ar?'متابعة':'Resume',exact:true}).click();
 await expect(run).toHaveAttribute('data-state','working');
 await expect(run).toHaveAttribute('aria-busy','true');
 for(let i=0;i<3;i++) await page.getByRole('button',{name:ar?'إكمال الخطوة التالية':'Complete next step'}).click();
 await expect(run).toHaveAttribute('data-state','done');
 await expect(run.locator('li[data-status="done"]')).toHaveCount(5);
 await expect(run.locator('li[data-status="active"]')).toHaveCount(0);
 await run.getByRole('button',{name:ar?'إرسال':'Ship',exact:true}).click();
 await expect(page.getByText(ar?'تم إرسال الشحنة.':'Shipment shipped.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:ar?'عرض المسودة':'View draft'}).first().click();
 await expect(page.getByText(ar?'تم فتح المسودة.':'Opened draft confirmation.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:ar?'إعادة المحاولة':'Retry'}).click();
 await expect(page.getByText(ar?'جارٍ إعادة مزامنة المخزون.':'Retrying stock sync.',{exact:true})).toBeVisible();
 await run.screenshot({path:`${evidence}/completed-run-${locale}.png`});
 }
});
await page.goto('http://127.0.0.1:5284');
await scenario('Real React Chat plain output, custom attribution, Arabic attribution, and ChatStep embedded run',async()=>{
 await expect(page.locator('#plain')).toHaveText('Plain assistant content.');
 await expect(page.locator('#plain > p')).toHaveText('Plain assistant content.');
 await expect(page.locator('#plain .ts-chat__assistant-head')).toHaveCount(0);
 await expect(page.locator('#plain .ts-chat__assistant-body')).toHaveCount(0);
 const section=page.getByRole('region',{name:'Attribution variants'});
 await expect(section.getByText('via Moe',{exact:true})).toBeVisible();
 await expect(section.getByText('Requested by Noor',{exact:true})).toBeVisible();
 await expect(section.getByText('عبر مو',{exact:true})).toBeVisible();
 const step=section.locator('article.ts-chat__step').filter({hasText:'Giza'});
 await expect(step.getByText('via Noor',{exact:true})).toBeVisible();
 await expect(step.getByRole('article',{name:'Stock check — Giza, Failed'})).toBeVisible();
 await expect(section.locator('article.ts-chat__step').filter({hasText:'Petra'}).locator('[data-slot="message-attribution"]')).toHaveCount(0);
 await section.screenshot({path:`${evidence}/chat-variants.png`});
});
await scenario('Streaming and explicit disabled actions reject clicks; completed OpenUI emits structured action',async()=>{
 const region=page.getByRole('region',{name:'Streaming guard'});
 await expect(region.getByRole('button',{name:'Ship',exact:true})).toBeDisabled();
 await expect(region.getByRole('button',{name:'View draft',exact:true})).toBeDisabled();
 await region.getByRole('button',{name:'Ship',exact:true}).evaluate(button=>button.click());
 await expect(region.locator('#events')).toHaveText('[]');
 await region.getByRole('button',{name:'Toggle streaming'}).click();
 await region.getByRole('button',{name:'Ship',exact:true}).focus();
 await page.keyboard.press('Enter');
 await expect.poll(async()=>JSON.parse(await region.locator('#events').textContent())).toEqual([{type:'ship',params:{agent:'kyoto',title:'Verification output',state:'done',action:'ship'},humanFriendlyMessage:'Ship',formName:'AgentRun',formState:{}}]);
 for(const label of ['Blocked primary','Blocked secondary','Blocked item']) await expect(page.getByRole('button',{name:label,exact:true})).toBeDisabled();
 await region.screenshot({path:`${evidence}/openui-action-event.png`});
});
await scenario('Chat action veto leaves run available; accepting sends one action turn and locks sibling buttons against replay',async()=>{
 const region=page.getByRole('region',{name:'Action turn'});
 await region.getByRole('button',{name:'Ship',exact:true}).click();
 await expect(region.locator('#turns')).toHaveText('[]');
 await expect(region.getByRole('button',{name:'Ship',exact:true})).toBeEnabled();
 await region.getByRole('button',{name:'Allow action: false',exact:true}).click();
 await region.getByRole('button',{name:'Ship',exact:true}).click();
 await expect(region.getByRole('button',{name:'Ship',exact:true})).toBeDisabled();
 await expect(region.getByRole('button',{name:'View draft',exact:true})).toBeDisabled();
 await expect.poll(async()=>JSON.parse(await region.locator('#turns').textContent()).map(t=>t.role)).toEqual(['action','assistant']);
 const turns=JSON.parse(await region.locator('#turns').textContent());
 expect(turns[0].action.name).toBe('ship');
 expect(turns[0].action.values).toEqual({agent:'kyoto',title:'Verification output',state:'done',action:'ship'});
 await region.getByRole('button',{name:'Ship',exact:true}).evaluate(button=>button.click());
 expect(JSON.parse(await region.locator('#turns').textContent())).toEqual(turns);
 await region.screenshot({path:`${evidence}/locked-action-turn.png`});
 await writeFile(`${evidence}/action-turn.json`,JSON.stringify(turns,null,2));
});
await scenario('Reduced motion stops working indicator, preserves completion marks, and keyboard focus remains visible on mobile RTL',async()=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto('http://127.0.0.1:5283/components/AgentRun?locale=ar&dir=rtl&theme=dark');
 const run=page.locator('[data-slot="agent-run"]').first();
 await expect(run.locator('.ts-agent-run__spinner')).toBeVisible();
 expect(await run.locator('.ts-agent-run__spinner').evaluate(el=>el.getAnimations().flatMap(a=>a.effect.getKeyframes()).every(frame=>!frame.transform || frame.transform === 'none'))).toBe(true);
 await page.getByRole('button',{name:'إكمال الخطوة التالية'}).click();
 await expect(run.locator('li[data-status="done"]')).toHaveCount(3);
 expect(await run.locator('[data-ts-stroke]').first().evaluate(el=>getComputedStyle(el).animationName)).not.toContain('draw');
 const pause=run.getByRole('button',{name:'إيقاف مؤقت',exact:true});
 await pause.focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
 await expect(pause).toBeFocused();
 expect(await pause.evaluate(el=>{const s=getComputedStyle(el);return [s.outlineWidth,s.outlineOffset,s.outlineColor]})).toEqual(['2px','2px','rgb(2, 133, 255)']);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
 await run.screenshot({path:`${evidence}/reduced-motion-rtl-focus.png`});
});
} finally {await writeFile(`${evidence}/live-scenarios.json`,JSON.stringify(results,null,2)); console.log(JSON.stringify(results,null,2)); await browser.close();}
if(results.some(r=>r.result==='fail'))process.exitCode=1;
