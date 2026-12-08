import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const root='~/.no-mistakes/evidence/01M9B89MSBREM5KTXBQGCBP4CA';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});let outcome;
try{
await p.goto('http://127.0.0.1:5196/?menu=burgers&empty');
const trigger=p.getByRole('button',{name:'Customise Classic Smash',exact:true});await trigger.focus();await p.keyboard.press('Enter');
const d=p.getByRole('dialog');await expect(d).toBeVisible();await expect(d).toHaveAttribute('data-open','');
await d.getByRole('button',{name:'Cancel',exact:true}).focus();await p.keyboard.press('Escape');
try {await expect(d).not.toBeVisible();outcome={escape:'pass',focusReturned:await trigger.evaluate(e=>e===document.activeElement)};} catch(e){outcome={escape:'fail',error:e.message,dialog:await d.innerText(),active:await p.evaluate(()=>document.activeElement?.outerHTML)};await p.screenshot({path:root+'/kiosk-escape-production.png',fullPage:true});}
console.log(JSON.stringify(outcome,null,2));await writeFile(root+'/kiosk-escape-production.json',JSON.stringify(outcome,null,2));
}finally{await b.close();}
if(outcome.escape==='fail')process.exitCode=1;
