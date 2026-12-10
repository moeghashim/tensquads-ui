import { chromium, expect } from '@playwright/test';
import { writeFile, readFile } from 'node:fs/promises';
const dir='~/.no-mistakes/evidence/01M9FX92S0EJRG4ZVYCVMNP5J2';
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage();
const records=[];
const shot=async name=>page.screenshot({path:`${dir}/${name}.png`,fullPage:true,animations:'disabled'});
const open=async (path,locale='en',theme='light')=>{await page.goto(`http://127.0.0.1:5197${path}${path.includes('?')?'&':'?'}locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');await page.evaluate(()=>document.fonts.ready);};
try {
for(const locale of ['en','ar']){
 await open('/workflows',locale);
 await page.getByRole('banner').getByRole('button',{name:locale==='en'?/^Search/:/^بحث/}).click();
 const dialog=page.getByRole('dialog',{name:locale==='en'?'Search':'البحث',exact:true});
 await expect(dialog).toBeVisible(); await shot(`search-${locale}`);
 await dialog.getByRole('combobox').fill('zzznomatch');
 await expect(dialog.getByText(locale==='en'?'No matches':'لا توجد نتائج',{exact:true})).toBeVisible();
 await shot(`search-empty-${locale}`); await page.keyboard.press('Escape');await expect(dialog).toBeHidden();
 records.push({scenario:'localized search and adversarial empty result',locale,result:'pass'});
}
const pkg=JSON.parse(await readFile('package.json','utf8'));
for(const locale of ['en','ar']){
 await open('/get-started',locale,locale==='ar'?'dark':'light');
 const client=page.locator('[aria-labelledby="openui-client-heading"]'); const agent=page.locator('[aria-labelledby="agent-heading"]');
 await expect(client).toBeVisible(); await expect(agent).toContainText(pkg.dependencies['@ui-sdk/react']);
 await shot(`get-started-${locale}`);
 const blocks=await page.locator('.get-started-code code').allTextContents();
 await writeFile(`${dir}/get-started-${locale}-codes.json`,JSON.stringify(blocks,null,2));
 if(locale==='en'){
  const clientCode=client.locator('.get-started-code').first();
  await clientCode.getByRole('button',{name:'Copy',exact:true}).click();
  if(await page.evaluate(()=>navigator.clipboard.readText())!==blocks[4])throw Error('Actual clipboard mismatch');
  await writeFile('.local-validation/GeneratedPanel.tsx',blocks[4]);
  await writeFile('.local-validation/agent.ts',blocks[10]);
  await writeFile('.local-validation/program.json',JSON.stringify(blocks[5]));
 }
 const response=await page.request.get(`http://127.0.0.1:5197/get-started.md${locale==='ar'?'?locale=ar':''}`);
 if(!response.ok())throw Error(`Markdown HTTP ${response.status()}`);
 const md=await response.text(); await writeFile(`${dir}/get-started-${locale}.md`,md);
 for(const snippet of [blocks[4],blocks[5],blocks[9],blocks[10]])if(!md.includes(snippet))throw Error('Markdown twin missing emitted code');
 await page.setViewportSize({width:390,height:844});await expect(page.locator('.sl-toc-inline')).toBeVisible();
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
 if(overflow)throw Error('Get started mobile overflow');
 await shot(`get-started-mobile-${locale}`);await page.setViewportSize({width:1440,height:900});
 records.push({scenario:'Get started localized code, package pin, Markdown twin and mobile',locale,version:pkg.dependencies['@ui-sdk/react'],result:'pass'});
}
await open('/components/DataTable'); await page.getByRole('heading',{name:'Usage',exact:true}).scrollIntoViewIfNeeded();await shot('datatable-docs');
const tableDocResponse=await page.request.get('http://127.0.0.1:5197/components/DataTable.md');const tableDoc=await tableDocResponse.text();
await writeFile(`${dir}/DataTable.md`,tableDoc);
const tableExample=tableDoc.match(/```tsx\n([\s\S]*?)\n```/)?.[1];if(!tableExample)throw Error('No public DataTable example');
await writeFile('.local-validation/table-example.json',JSON.stringify(tableExample));
for(const motion of ['no-preference','reduce']){
 await page.emulateMedia({reducedMotion:motion});await open('/templates/onboarding?frame=true');
 await page.getByRole('button',{name:'Late-night smash burgers',exact:true}).click();
 await page.getByRole('button',{name:'Olaya District · open till 3 am',exact:true}).click();
 await page.getByRole('button',{name:'Mid-range (SAR 32–36)',exact:true}).click();
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+1000));
 await page.getByRole('button',{name:'Start market research',exact:true}).click();
 const phase=page.locator('[data-research-phase]');
 if(motion==='no-preference'){
  await expect(phase).toHaveAttribute('data-research-phase','live');await shot('research-live');
  await page.clock.runFor(1620);await expect(phase).toHaveAttribute('data-research-phase','live');
  const steps=await phase.locator('[data-slot="activity-feed"] li').allTextContents();
  await page.clock.runFor(359);await expect(phase).toHaveAttribute('data-research-phase','live');
  await page.clock.runFor(1);await expect(phase).toHaveAttribute('data-research-phase','result');
  records.push({scenario:'research timing',motion,liveThroughMs:1979,resultAtMs:1980,completedFeed:steps,result:'pass'});
 }else{await expect(phase).toHaveAttribute('data-research-phase','result');records.push({scenario:'research reduced motion skips timer',result:'pass'});}
 await shot(`research-result-${motion}`);await page.clock.resume();
}
} finally {await writeFile(`${dir}/product-results.json`,JSON.stringify(records,null,2));await browser.close();}
