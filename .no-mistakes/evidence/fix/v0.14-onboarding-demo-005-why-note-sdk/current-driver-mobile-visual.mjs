import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch();
const evidence='~/.no-mistakes/evidence/01M9BBCWGM18SHP1HM2F1P3CXX';
try{
const page=await browser.newPage({viewport:{width:390,height:900}});
await page.goto('http://127.0.0.1:5200/components/WebsiteBuildFrame?locale=ar&dir=rtl&theme=dark');
await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
const hero=page.locator('[data-slot="website-build-frame"]').first().locator('[data-section-id="hero"]');
await hero.scrollIntoViewIfNeeded();
await page.evaluate(()=>document.fonts.ready);
await page.evaluate(async()=>{await Promise.allSettled(document.getAnimations().filter(a=>Number.isFinite(a.effect?.getTiming().iterations)).map(a=>a.finished));});
await expect(hero).toBeVisible();
await expect(hero.locator('[data-slot="website-build-frame-why"]')).toBeVisible();
console.log(JSON.stringify(await hero.evaluate(el=>({visible:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),bounds:el.getBoundingClientRect().toJSON(),text:el.textContent})),null,2));
await page.screenshot({path:`${evidence}/current-mobile-viewport.png`});
await hero.screenshot({path:`${evidence}/current-mobile-hero.png`});
await hero.locator('[data-slot="website-build-frame-section-trigger"]').click();
await expect(hero.locator('[data-slot="website-build-frame-section-trigger"]')).toHaveAttribute('aria-expanded','false');
await hero.locator('[data-slot="website-build-frame-section-trigger"]').press('Enter');
await expect(hero.locator('[data-slot="website-build-frame-why"]')).toBeVisible();
console.log('PASS: Arabic dark mobile hero and why-note visibly render in viewport; click closes and Enter reopens.');
}finally{await browser.close();}
