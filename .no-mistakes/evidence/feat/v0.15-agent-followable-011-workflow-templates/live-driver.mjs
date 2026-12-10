import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const evidence='~/.no-mistakes/evidence/01M9ESX7210A0A4CKH685TATAB';
const base='http://127.0.0.1:5197';
const browser=await chromium.launch();
const results=[];
async function scenario(name, body) { console.log('START '+name); try { const detail=await body(); results.push({name,result:'pass',detail}); } catch(error) { results.push({name,result:'fail',error:String(error)}); } await writeFile(`${evidence}/live-results.json`,JSON.stringify(results,null,2)); }
const contexts=[];
try {
for(const locale of ['en','ar']) {
 const ar=locale==='ar';
 const context=await browser.newContext({viewport:{width:390,height:900}}); contexts.push(context);
 const page=await context.newPage(); page.setDefaultTimeout(8000); page.setDefaultNavigationTimeout(15000);
 const names=ar?{palette:'إضافة خطوة',inspector:'لوحة الخصائص',end:'خطوة النهاية',title:'العنوان',reserved:'النهاية (١)',start:'البداية',connect:'+ ربط بخطوة',transform:'تحويل',search:'البحث في مسار العمل',dup:'نسخ الخطوة'}:{palette:'Add a step',inspector:'Inspector',end:'End step',title:'Title',reserved:'End (1)',start:'Start',connect:'+ Connect to a step',transform:'Transform',search:'Search workflow',dup:'Duplicate step'};
 const open=async()=> {await page.goto(`${base}/nodes/support?locale=${locale}&dir=${ar?'rtl':'ltr'}&theme=light`);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true'); await expect(page.locator('.builder-phone-step')).toHaveCount(6);};
 const add=async(label)=> {const toggle=page.getByRole('button',{name:names.palette,exact:true}); if(await toggle.getAttribute('aria-expanded')!=='true') await toggle.click(); await page.locator('#builder-palette').getByRole('button',{name:label,exact:true}).click(); await page.keyboard.press('Escape');};
 const showInspector=async()=>{ const toggle=page.getByRole('button',{name:names.inspector,exact:true}); if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();};
 await scenario(`Phone ${locale}: unique node, connection and command names after two End inserts, reserved-name rename, Transform and duplication`,async()=>{
  await open(); await add(names.end); await add(names.end); await showInspector(); await page.getByRole('textbox',{name:names.title,exact:true}).fill(names.reserved); await page.keyboard.press('Escape');
  const expected=ar?['النهاية (٢)','النهاية (٣)','النهاية (١)']:['End (2)','End (3)','End (1)'];
  const endControls=page.locator('.builder-phone-step').filter({hasText:ar?'النهاية':'End'});
  
  for(const name of expected) await expect(page.locator('.builder-phone-flow').getByRole('button',{name,exact:true})).toHaveCount(1);
  await add(names.transform);
  await page.locator('.builder-phone-step[data-node-id="start"]').click(); await showInspector();
  const trigger=page.locator('#builder-inspector').getByRole('combobox').last(); await trigger.click();
  const options=page.getByRole('option'); const targets=await options.allTextContents(); if(new Set(targets).size!==targets.length)throw Error(`Duplicate targets: ${targets}`);
  for(const name of expected) await expect(page.getByRole('option',{name,exact:true})).toBeVisible(); await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await page.locator('.site-search-button').click(); const dialog=page.getByRole('dialog',{name:names.search});await expect(dialog).toBeVisible();
  const addLabel=ar?`أضف ${names.transform}`:`Add ${names.transform}`; const jumpLabel=ar?`انتقل إلى ${names.transform}`:`Go to ${names.transform}`;
  await expect(dialog.getByRole('option',{name:addLabel,exact:true})).toBeVisible();await expect(dialog.getByRole('option',{name:jumpLabel,exact:true})).toBeVisible();
  const commandSnapshot=await dialog.ariaSnapshot();await writeFile(`${evidence}/commands-${locale}.txt`,commandSnapshot);await page.keyboard.press('Escape'); await expect(dialog).toBeHidden(); if(await page.getByRole('button',{name:names.inspector,exact:true}).getAttribute('aria-expanded')==='true') await page.getByRole('button',{name:names.inspector,exact:true}).click();
  await page.locator('.builder-phone-flow').getByRole('button',{name:names.reserved,exact:true}).click();await showInspector();await page.getByRole('button',{name:new RegExp(names.dup)}).click();await page.keyboard.press('Escape');
  const labels=await page.locator('.builder-phone-step').evaluateAll(els=>els.map(el=>el.getAttribute('aria-label'))); if(labels.some(x=>!x)||new Set(labels).size!==labels.length)throw Error(`Duplicate phone labels: ${labels}`);
  await page.screenshot({path:`${evidence}/edited-phone-${locale}.png`,fullPage:true}); await writeFile(`${evidence}/edited-phone-${locale}.txt`,await page.locator('.builder-phone-flow').ariaSnapshot());return {labels,targets,commands:[addLabel,jumpLabel]};
 });
 await scenario(`Desktop ${locale}: edited End controls retain distinct accessible names after switching from phone to Canvas`,async()=>{
  await page.setViewportSize({width:1440,height:900});await expect(page.locator('[data-slot="workflow-canvas"]')).toBeVisible();
  const nodes=page.locator('.builder-stage [data-node-id]');const snapshot=await page.locator('[data-slot="workflow-canvas"]').ariaSnapshot();await writeFile(`${evidence}/edited-desktop-${locale}.txt`,snapshot);await page.screenshot({path:`${evidence}/edited-desktop-${locale}.png`,fullPage:true});
  const labels=[];for(const node of await nodes.all()){labels.push(await node.getAttribute('aria-label') || (await node.ariaSnapshot()).split('\n')[0]);}
  if(new Set(labels).size!==labels.length)throw Error(`Canvas exposes duplicate names: ${JSON.stringify(labels)}`);return labels;
 });
 await scenario(`Phone ${locale}: opening Inspector preserves label-in-name accessibility`,async()=>{
  await page.setViewportSize({width:390,height:900});await open();await showInspector();const violations=(await new AxeBuilder({page}).analyze()).violations;await writeFile(`${evidence}/phone-axe-${locale}.json`,JSON.stringify(violations,null,2));await page.screenshot({path:`${evidence}/phone-inspector-${locale}.png`,fullPage:true});if(violations.length)throw Error(violations.map(v=>`${v.id}: ${v.nodes.map(n=>n.target).join(', ')}`).join('\n'));return 'No axe violations';
 });
 await context.close();
}
await scenario('Local Markdown HTTP endpoints publish README copy instructions and source contracts for both locales and every builder ID',async()=>{
 const statuses=[];for(const locale of ['en','ar']) for(const route of ['/nodes','/nodes/support','/nodes/orders','/nodes/onboarding','/workflows']) {
  const response=await fetch(`${base}${route}.md?locale=${locale}`);if(!response.ok)throw Error(`${route}: ${response.status}`);const text=await response.text(); const folder=route==='/workflows'?'workflows':'workflow-builder';const readme=await readFile(`templates/${folder}/README.md`,'utf8');
  const copy=readme.split('## Copy it\n')[1].split('\n## ')[0].trim();if(!text.includes(copy))throw Error(`${route} ${locale}: missing copy instructions`);
  const files=folder==='workflows'?['Workflows.tsx','workflows.css']:['WorkflowBuilder.tsx','StepInspector.tsx','BuilderGuide.tsx','copy.ts','demo-workflows.ts','node-accessible-names.ts','history.ts','viewport.ts','workflow-builder.css'];
  for(const file of files){if(!text.includes(`### ${file}`))throw Error(`${route} missing file heading ${file}`);if(route==='/nodes'||route==='/workflows'){const source=await readFile(`templates/${folder}/${file}`,'utf8');if(!text.includes(source.trim()))throw Error(`${route} missing emitted source ${file}`);}else if(!text.includes(`/templates/${folder}/${file}`))throw Error(`${route} missing source link ${file}`);}
  await writeFile(`${evidence}/${route.slice(1).replaceAll('/','-')}-${locale}.md`,text); statuses.push({route,locale,status:response.status,files:files.length});
 }return statuses;
});
await scenario('Selector CLI maps README-only template edits to actual Nodes and Workflows crawl and smoke routes',async()=>{
 const output=[];for(const folder of ['workflow-builder','workflows']){ const raw=execFileSync('pnpm',['exec','node','scripts/e2e-select.mjs','--event','pull_request','--files-json',JSON.stringify([`templates/${folder}/README.md`])],{encoding:'utf8'});const plan=JSON.parse(raw);const expected=folder==='workflows'?['/workflows']:['/nodes','/nodes/onboarding','/nodes/orders','/nodes/support'];for(const key of ['crawlRoutes','smokeRoutes'])if(JSON.stringify(plan[key])!==JSON.stringify(expected))throw Error(`${folder} ${key}: ${JSON.stringify(plan[key])}`);output.push({folder,...plan});} await writeFile(`${evidence}/readme-route-plans.json`,JSON.stringify(output,null,2));return output.map(({folder,crawlRoutes,smokeRoutes})=>({folder,crawlRoutes,smokeRoutes}));
});
}finally {await browser.close();}
console.log(JSON.stringify(results,null,2));process.exitCode=results.some(r=>r.result==='fail')?1:0;
