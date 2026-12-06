import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M95BAZ212HWS6MBNRC8D94M2';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const observations=[];
try {
  for (const [locale,theme] of [['en','light'],['ar','dark']]) {
    for (const [route,selector,frame] of [
      ['/components/Card','.dashboard-component-preview',false],
      ['/components/RunWaterfall','.ts-card:has(.ts-waterfall)',false],
      ['/templates/team-board','.template-board__layout',true],
      ['/templates/app-shell','.template-shell',true],
    ]) {
      await page.setViewportSize({width:1440,height:900});
      await page.goto(`http://127.0.0.1:5197${route}?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}${frame?'&frame=true':''}`);
      await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
      await page.evaluate(()=>document.fonts.ready);
      await expect(page.locator(selector).first()).toBeVisible();
      const slug=route.slice(1).replaceAll('/','-')+'-'+locale+'-'+theme;
      await page.locator(selector).first().screenshot({path:`${evidence}/${slug}-detail.png`,animations:'disabled'});
      observations.push({route,locale,theme,surfaces:await page.locator('.ts-card,.ts-card__body,.ts-stat-tile,.ts-waterfall,.template-shell__panel,.template-shell__sidebar,.ts-segmented-control').evaluateAll(elements=>elements.map(el=>{
        const s=getComputedStyle(el); let p=el.parentElement;
        while(p&&getComputedStyle(p).backgroundColor==='rgba(0, 0, 0, 0)')p=p.parentElement;
        return {element:el.className,variant:el.getAttribute('data-variant'),fill:s.backgroundColor,under:p?getComputedStyle(p).backgroundColor:null,border:s.borderInlineEndWidth,shadow:s.boxShadow};
      }))});
      if(route==='/templates/app-shell'){
        await page.setViewportSize({width:390,height:844});
        const trigger=page.getByRole('button',{name:locale==='en'?'Open workspace navigation':'فتح قائمة مساحة العمل'});
        await expect(trigger).toBeVisible();
        await page.screenshot({path:`${evidence}/${slug}-phone.png`,fullPage:true,animations:'disabled'});
        await trigger.click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.screenshot({path:`${evidence}/${slug}-phone-navigation.png`,fullPage:true,animations:'disabled'});
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await expect(trigger).toBeFocused();
      }
      if(route==='/templates/team-board'&&locale==='en'){
        await page.setViewportSize({width:390,height:844});
        await page.getByRole('radio',{name:/Live work/}).click();
        await expect(page.getByRole('radio',{name:/Live work/})).toBeChecked();
        await page.screenshot({path:`${evidence}/${slug}-phone-live-work.png`,fullPage:true,animations:'disabled'});
      }
    }
  }
} finally {
  await writeFile(`${evidence}/rendered-surface-observations.json`,JSON.stringify(observations,null,2));
  await browser.close();
}
