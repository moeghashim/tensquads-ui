import {chromium,expect} from '@playwright/test';
import {writeFileSync} from 'node:fs';
const evidence='~/.no-mistakes/evidence/01M9FZBY5HFRNPT64A1C9G011J';
const browser=await chromium.launch({headless:true});
const results=[];
try {
 const page=await browser.newPage({viewport:{width:1440,height:1100},reducedMotion:'reduce'});
 const visit=async(path)=>{await page.goto('http://127.0.0.1:5198/'+path);await expect(page.locator('h1')).toBeVisible()};
 await visit('?case=money');
 await expect(page.getByText('Amount $20.00',{exact:true})).toBeVisible();
 await expect(page.getByText('Limit $20.00',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Approve',exact:true})).toBeVisible();
 await page.screenshot({path:evidence+'/money-default-english.png',fullPage:true});
 results.push({case:'20,000,000 USD millionths, default English',text:await page.locator('main').innerText()});
 await visit('?case=money&locale=ar');
 await expect(page.getByRole('button',{name:'موافقة',exact:true})).toBeVisible();
 await expect(page.getByText(/المبلغ.*٢٠٫٠٠/)).toBeVisible();
 await expect(page.getByText(/الحد.*٢٠٫٠٠/)).toBeVisible();
 await page.screenshot({path:evidence+'/money-context-arabic.png',fullPage:true});
 results.push({case:'Arabic context, locale omitted on ApprovalCard',text:await page.locator('main').innerText()});
 await visit('?case=money&locale=ar&explicit=1');
 await expect(page.getByRole('button',{name:'Approve',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'موافقة',exact:true})).toHaveCount(0);
 await expect(page.getByText('Amount $20.00',{exact:true})).toBeVisible();
 results.push({case:'Explicit English overrides Arabic context',text:await page.locator('main').innerText()});
 await page.screenshot({path:evidence+'/money-explicit-english.png',fullPage:true});
 await visit('?case=currency&locale=ar');
 await expect(page.getByRole('textbox',{name:'Budget',exact:true})).toHaveValue('١٬٢٥٠٫٥٠');
 results.push({case:'CurrencyInput uses major units and inherits Arabic',value:await page.getByRole('textbox',{name:'Budget'}).inputValue()});
 await page.screenshot({path:evidence+'/currency-context-arabic.png',fullPage:true});
 await visit('?case=goal&locale=ar');
 await expect(page.getByRole('meter')).toHaveAttribute('aria-valuenow','45');
 await expect(page.getByRole('meter')).toHaveAccessibleName('تقدم الهدف');
 results.push({case:'GoalCard fraction .45 renders localized 45 percent',text:await page.locator('main').innerText(),meter:await page.getByRole('meter').getAttribute('aria-valuenow')});
 await page.screenshot({path:evidence+'/goal-context-arabic.png',fullPage:true});
 const docs={
  '/components/ApprovalCard.md':['integer millionths of a US dollar','20000000','OpenUILocaleContext'],
  '/components/CurrencyInput.md':['major currency units','OpenUILocaleContext'],
  '/components/GoalCard.md':['OpenUILocaleContext'],
  '/workflows.md':['must come after the shell stylesheet','@import "./site-layout.css"','@import "./workflows.css"'],
  '/foundations/guide.md':['اطلب من وكيلك','workflows.css']
 };
 for(const [path,terms] of Object.entries(docs)){
  const response=await page.request.get('http://127.0.0.1:5197'+path);expect(response.ok(),path).toBeTruthy();
  const body=await response.text();for(const term of terms) expect(body,path).toContain(term);
  writeFileSync(evidence+'/'+path.replaceAll('/','_').slice(1),body);
  results.push({case:'Served documentation contract',path,status:response.status(),terms});
 }
 await page.goto('http://127.0.0.1:5197/components/ApprovalCard?locale=ar');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await expect(page.getByText('اطلب من وكيلك',{exact:true})).toBeVisible();
 await page.getByRole('heading',{name:'Platform contract',exact:true}).scrollIntoViewIfNeeded();
 await page.screenshot({path:evidence+'/approval-docs-arabic-rail.png'});
 results.push({case:'Arabic documentation rail matches DESIGN label',visibleLabel:'اطلب من وكيلك'});
 for(const [locale,width,theme] of [['en',1440,'light'],['ar',390,'dark']]){
  await page.setViewportSize({width,height:1000});
  await page.goto(`http://127.0.0.1:5197/workflows?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await expect(page.locator('.workflow-list__grid').getByRole('article')).toHaveCount(3);
  const layout=await page.evaluate(()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth,direction:getComputedStyle(document.documentElement).direction,paddingBlock:getComputedStyle(document.querySelector('.workflow-list')).paddingBlock,leadMarginBlock:getComputedStyle(document.querySelector('.docs-page-head__lead')).marginBlock}));
  expect(layout.scroll).toBeLessThanOrEqual(layout.viewport);
  expect(layout.direction).toBe(locale==='ar'?'rtl':'ltr');
  results.push({case:'Workflows responsive rendered layout',locale,width,theme,layout});
  await page.screenshot({path:evidence+`/workflows-${locale}-${width}.png`,fullPage:true});
 }
 writeFileSync(evidence+'/live-browser-results.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally {await browser.close()}
