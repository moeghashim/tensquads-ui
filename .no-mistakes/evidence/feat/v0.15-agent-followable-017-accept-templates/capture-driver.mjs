import {chromium,expect}from'@playwright/test';
const evidence='~/.no-mistakes/evidence/01M9FHVEFGQ9TNASSNYA5SXN33';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
async function settledShot(name){await p.evaluate(async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getComputedTiming().iterations!==Infinity).map(a=>a.finished));});await p.screenshot({path:`${evidence}/${name}.png`});}
try{
 await p.goto('http://127.0.0.1:5188/templates/team-board?locale=en&theme=light&frame=true');await expect(p.locator('html')).toHaveAttribute('data-hydrated','true');await p.getByRole('radio',{name:/Live work/}).click();await p.getByRole('button',{name:/Timeline: Reconcile Mada settlement batch/}).click();await expect(p.getByRole('dialog')).toBeVisible();await settledShot('team-board-phone-timeline');await p.getByRole('button',{name:'Close run timeline',exact:true}).click();await expect(p.getByRole('dialog')).toHaveCount(0);
 await p.setViewportSize({width:1440,height:900});await p.goto('http://127.0.0.1:5188/components/RunWaterfall?locale=en&theme=light');await expect(p.locator('html')).toHaveAttribute('data-hydrated','true');const host=p.locator('.ts-waterfall-host').first();for(const [width,mode]of [[399,'bottom-sheet'],[400,'side-sheet'],[703,'side-sheet'],[704,'inline']]){await host.evaluate((e,w)=>{e.style.width=`${w}px`;e.style.maxWidth='none';},width);await expect(host).toHaveAttribute('data-detail-mode',mode);await settledShot(`runwaterfall-${width}`);}
 console.log('Captured settled production timeline and RunWaterfall boundary screenshots; all checks passed.');
}finally{await b.close();}
