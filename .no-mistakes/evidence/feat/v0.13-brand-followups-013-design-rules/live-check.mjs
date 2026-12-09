import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
const {chromium,expect}=createRequire(process.cwd()+'/package.json')('@playwright/test');
const evidence='~/.no-mistakes/evidence/01M9D4RY88TZJE8PW5HRBDJY6G';
const browser=await chromium.launch();
const results={oracle:'Task 013, restored rules from commit 10e5cf74, and documented responsive layout; synthetic Products demo on localhost:5197'};
try {
 const page=await browser.newPage({viewport:{width:1440,height:1400}});
 await page.goto('http://127.0.0.1:5197/foundations/guide?locale=en&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const article=page.getByRole('article');
 const title=article.locator('p').filter({hasText:'RecordTable rules (PLAN.md D54, Calm look):'});
 const list=title.locator('xpath=following-sibling::ul[1]');
 await expect(list.locator(':scope > li')).toHaveCount(9);
 for(const text of ['comfortable','compact','Row hairlines','No semibold','currencyInHeader: true','Boolean cells','No active-cell ring','Totals are quiet','raised Card','at 640 px (40rem) and below','above 640 px']) await expect(list).toContainText(text);
 await expect(title.locator('xpath=preceding-sibling::p[1]').getByRole('link',{name:'component reference'})).toBeVisible();
 await title.scrollIntoViewIfNeeded();
 await page.screenshot({path:evidence+'/design-guide-final.png'});
 results.guide={result:'pass',rules:await list.innerText(),placement:'directly below component reference paragraph'};
 const twin=await page.request.get('http://127.0.0.1:5197/foundations/guide.md');
 expect(twin.status()).toBe(200);
 expect(twin.headers()['content-type']).toContain('text/markdown');
 const body=await twin.text();
 expect(body).toContain('at 640 px (40rem) and below');
 expect(body).toContain('above 640 px');
 await writeFile(evidence+'/design-guide-final-served.md',body);
 results.markdown={result:'pass',status:twin.status(),contentType:twin.headers()['content-type']};
 results.boundary=[];
 for(const width of [639,640,641]){
  await page.setViewportSize({width,height:1000});
  await page.goto('http://127.0.0.1:5197/templates/products?locale=en&theme=light&frame=true');
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await expect(page.getByRole('grid',{name:'Products'})).toBeVisible();
  const geometry=await page.locator('.ts-rt-scroll').evaluate(el=>{
   const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();
   const search=document.querySelector('.ts-rt-bar__search').getBoundingClientRect();
   const actions=document.querySelector('.ts-rt-bar__actions').getBoundingClientRect();
   return {startInset:r.left-p.left,endInset:p.right-r.right,searchBottom:search.bottom,actionsTop:actions.top};
  });
  if(width<=640){expect(geometry.startInset).toBe(0);expect(geometry.endInset).toBe(0);expect(geometry.searchBottom).toBeLessThanOrEqual(geometry.actionsTop);}
  else {expect(geometry.startInset).toBe(16);expect(geometry.endInset).toBe(16);expect(geometry.searchBottom).toBeGreaterThan(geometry.actionsTop);}
  results.boundary.push({result:'pass',viewportWidth:width,...geometry});
 }
 await writeFile(evidence+'/final-live-observations.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally {await browser.close();}
