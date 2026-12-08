import {chromium} from '@playwright/test';
const browser=await chromium.launch();
try {
const page=await browser.newPage({viewport:{width:1440,height:1100}});
await page.goto('http://127.0.0.1:5198/.phase-test/index.html');
await page.getByRole('button',{name:'Action building-body',exact:true}).waitFor();
await page.locator('[data-section-id="building-body"] label span').filter({hasText:'Delivery wrapped building-body'}).click();
await page.locator('[data-section-id="done-body"] [data-slot="website-build-frame-section-trigger"]').click();
await page.evaluate(()=>document.fonts.ready);
await page.screenshot({path:'~/.no-mistakes/evidence/01M9BBCWGM18SHP1HM2F1P3CXX/current-nested-controls.png',fullPage:true});
console.log('Captured real WebsiteBuildFrame: checked nested label with its note closed, another section why-note open.');
}finally{await browser.close();}
