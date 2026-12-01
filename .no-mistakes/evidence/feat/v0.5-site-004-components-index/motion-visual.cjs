const {createRequire}=require('node:module');
const {writeFileSync}=require('node:fs');
const req=createRequire(process.cwd()+'/package.json');
const {chromium,expect}=req('@playwright/test');
const AxeBuilder=req('@axe-core/playwright').default;
const out='~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9';
(async()=>{
 const browser=await chromium.launch(); const records=[];
 try {
  for(const locale of ['en','ar']) for(const theme of ['light','dark']) {
   const context=await browser.newContext(); const page=await context.newPage();
   const dir=locale==='ar'?'rtl':'ltr';
   await page.goto(`http://127.0.0.1:5194/foundations/motion?locale=${locale}&dir=${dir}&theme=${theme}`);
   await page.evaluate(()=>document.fonts.ready);
   await expect(page.locator('[data-recipe]')).toHaveCount(9);
   for(const width of [1440,390]) {
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const result=await new AxeBuilder({page}).analyze();expect(result.violations).toEqual([]);
    await page.locator('[data-recipe="reveal"]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-recipe="reveal"] [data-ts-play]')).toHaveCount(7);
    await page.screenshot({path:`${out}/live-motion-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
    records.push({locale,theme,width,recipes:9,axeViolations:result.violations,overflow:false});
   }
   await context.close();
  }
  writeFileSync(`${out}/motion-visual-results.json`,JSON.stringify({result:'pass',records},null,2));
  console.log('Motion visual checks passed in both locales, themes and widths.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
