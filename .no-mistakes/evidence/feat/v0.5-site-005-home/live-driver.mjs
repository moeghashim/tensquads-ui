import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RGDT8D08SSS4ZG9AWAV081';
const base='http://127.0.0.1:54683';
const browser=await chromium.launch();
const results=[];
const context=await browser.newContext({permissions:['clipboard-read','clipboard-write']});
const page=await context.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
async function open(locale='en',theme='light',width=1440,reduced='no-preference',path='/'){
 await page.emulateMedia({reducedMotion:reduced});await page.setViewportSize({width,height:900});
 await page.goto(`${base}${path}?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}`);
 await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('html')).toHaveAttribute('lang',locale);
 await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
 await expect(page.locator('html')).toHaveAttribute('dir',locale==='ar'?'rtl':'ltr');
 await expect(page.locator('.home-install button, [data-recipe] button').first()).toBeVisible();
}
async function run(name,fn){try{const details=await fn();results.push({name,result:'pass',details});console.log('PASS',name);}catch(e){results.push({name,result:'fail',error:e.stack});console.log('FAIL',name,e.message);await page.screenshot({path:`${evidence}/failure-${results.length}.png`,fullPage:true});}await writeFile(`${evidence}/live-results.json`,JSON.stringify(results,null,2));}
try {
await run('Home layout, mobile overflow, accessibility, and reduced motion in both locales and themes',async()=>{
 const states=[];
 for(const locale of ['en','ar'])for(const theme of ['light','dark']){
 await open(locale,theme);
 await expect(page.locator('.home-pill')).toContainText('v0.1.0');
 await expect(page.locator('.home-hero h1')).toHaveText(locale==='en'?'UI components for people and agents':'مكوّنات واجهة للأشخاص والوكلاء');
 await expect(page.locator('.wall-wrap .ts-approval-card')).toBeVisible();
 await expect(page.locator('.wall-wrap [data-animated]')).toHaveCount(1);
 await expect(page.locator('.stream-code__footer')).toContainText(locale==='en'?'Line 7 of 7':'السطر 7 من 7');
 const h=await page.locator('.home-hero h1').boundingBox();expect(Math.abs(h.x+h.width/2-720)).toBeLessThan(2);
 for(const width of [1440,390]){
 await page.setViewportSize({width,height:900});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 const axe=await new AxeBuilder({page}).analyze();expect(axe.violations).toEqual([]);
 await page.screenshot({path:`${evidence}/home-${locale}-${theme}-${width}.png`,fullPage:true,animations:'disabled'});
 states.push({locale,theme,width,axeViolations:axe.violations.length});
 }
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();
 await expect(page.locator('.stream-code__footer')).toContainText(locale==='en'?'Line 7 of 7':'السطر 7 من 7');
 const movement=await page.locator('.wall-wrap').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>({name:a.animationName,frames:a.effect.getKeyframes()})));
 expect(movement).toEqual([]);
 }
 return states;
});
await run('Copy install command to the real browser clipboard',async()=>{
 const copied=[];
 for(const locale of ['en','ar']){
 await open(locale);await page.locator('.home-install button').click();
 await expect(page.locator('.home-install button')).toHaveAccessibleName(locale==='en'?'Copied':'تم النسخ');
 const text=await page.evaluate(()=>navigator.clipboard.readText());
 expect(text).toBe('npm install github:moeghashim/tensquads-ui#<commit-sha>');copied.push({locale,text});
 await page.locator('.home-install').screenshot({path:`${evidence}/clipboard-${locale}.png`});
 }return copied;
});
await run('Change wall switches, date preset, approval, and stop/resume using local sample data',async()=>{
 for(const locale of ['en','ar']){
 await open(locale);
 const wall=page.locator('.wall-wrap');const toggle=wall.getByRole('switch');
 await expect(toggle).toBeChecked();await toggle.click();await expect(toggle).not.toBeChecked();
 await wall.getByRole('button',{name:locale==='en'?'Refund policy':'سياسة الاسترداد',exact:true}).click();await expect(toggle).toBeChecked();
 await wall.getByRole('button',{name:locale==='en'?'Stop':'إيقاف',exact:true}).click();
 await expect(wall.locator('.wall-run')).toContainText(locale==='en'?'Paused':'متوقف مؤقتًا');await expect(wall.locator('[data-animated]')).toHaveCount(0);
 await wall.getByRole('button',{name:locale==='en'?'Resume':'استئناف',exact:true}).click();await expect(wall.locator('[data-animated]')).toHaveCount(1);
 const picker=wall.locator('.ts-date-range-picker');await picker.getByRole('button').click();
 await page.getByRole('button',{name:locale==='en'?'This week':'هذا الأسبوع',exact:true}).click();
 const apply=page.getByRole('button',{name:locale==='en'?'Apply':'تطبيق',exact:true});if(await apply.isVisible())await apply.click();
 await expect(picker.locator('..')).toContainText(locale==='en'?'7 days':'٧ يومًا');
 const approval=wall.locator('.wall-approval');await approval.getByRole('button').first().click();await expect(approval.getByRole('button').first()).toBeDisabled();
 await wall.screenshot({path:`${evidence}/wall-interacted-${locale}.png`});
 }return 'Both locales: policy switch toggled and chip restored it; Stop/Resume changed status and mascot; date preset became seven days; approval locked.';
});
await run('Browse all seven groups by pointer and keyboard, then open a component preserving URL state',async()=>{
 const visited=[];
 for(const locale of ['en','ar']){
 await open(locale,'dark');const browse=page.locator('.home-browse');
 const tabs=browse.getByRole('tab');
 expect(await tabs.count()).toBe(7);
 for(let i=0;i<7;i++){
 const tab=tabs.nth(i);await tab.click();await expect(tab).toHaveAttribute('aria-selected','true');
 const cards=browse.locator('.home-browse__panel:not([hidden]) .home-browse__card');
 expect(await cards.count()).toBe([5,5,3,6,6,5,6][i]);
 visited.push({locale,tab:await tab.innerText(),cards:await cards.count()});
 expect(await cards.locator('.component-card__specimen').count()).toBe(await cards.count());
 }
 await tabs.first().focus();await page.keyboard.press(locale==='ar'?'ArrowLeft':'ArrowRight');await page.keyboard.press('Enter');
 await expect(tabs.nth(1)).toHaveAttribute('aria-selected','true');
 await browse.screenshot({path:`${evidence}/browse-${locale}.png`});
 await browse.locator('.home-browse__panel:not([hidden]) .home-browse__card').first().click();
 await expect(page).toHaveURL(new RegExp(`/components/Input\\?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=dark$`));
 }
 return visited;
});
await run('Read home statistics and localized Markdown twin, and follow footer Credits',async()=>{
 const observations=[];
 for(const locale of ['en','ar']){
 await open(locale,'dark');
 const numbers=await page.locator('.home-stat strong').allTextContents();
 expect(numbers).toEqual(locale==='en'?['36','2','2','24']:['٣٦','٢','٢','٢٤']);
 const footer=page.getByRole('contentinfo');await footer.getByRole('link',{name:locale==='en'?'Credits':'شكر وتقدير',exact:true}).click();
 await expect(page).toHaveURL(/#credits$/);await expect(page.locator('#credits a')).toHaveText(['UI SDK','Agent-UI','OpenUI','UI Stacks']);
 const href=await footer.getByRole('link',{name:locale==='en'?'View as Markdown':'عرض بصيغة Markdown',exact:true}).getAttribute('href');
 const response=await page.request.get(base+href);expect(response.headers()['content-type']).toBe('text/markdown; charset=utf-8');
 const md=await response.text();await writeFile(`${evidence}/index-${locale}.md`,md);
 expect(md).toContain(locale==='en'?'# UI components for people and agents':'# مكوّنات واجهة للأشخاص والوكلاء');
 for(const n of numbers)expect(md).toContain(`**${n}**`);
 observations.push({locale,numbers,href,status:response.status()});
 await page.locator('#credits').screenshot({path:`${evidence}/credits-${locale}.png`});
 }return observations;
});
await run('Motion recipe page renders in both locales/themes with mobile accessibility and screenshots',async()=>{
 const states=[];
 for(const locale of ['en','ar'])for(const theme of ['light','dark']){
 await open(locale,theme,390,'no-preference','/foundations/motion');
 await expect(page.locator('[data-recipe]')).toHaveCount(9);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 const axe=await new AxeBuilder({page}).analyze();expect(axe.violations).toEqual([]);
 await page.screenshot({path:`${evidence}/motion-${locale}-${theme}-390.png`,fullPage:true,animations:'disabled'});
 states.push({locale,theme,axeViolations:0});
 }return states;
});
expect(errors).toEqual([]);
}finally{await context.close();await browser.close();}
if(results.some(x=>x.result==='fail'))process.exitCode=1;
