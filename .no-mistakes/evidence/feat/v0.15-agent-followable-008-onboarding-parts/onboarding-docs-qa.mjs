import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const dir='~/.no-mistakes/evidence/01M9EYJFS74NPKP3JYSEMX54GV';
const browser=await chromium.launch();
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const page=await context.newPage();
 await page.goto('http://127.0.0.1:5198/templates/onboarding?locale=en&theme=light');await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 for(const part of ['ScatterPlot','ActivityFeed','InsightCard','Bars'])await expect(page.locator('main').getByRole('link',{name:part,exact:true}).first()).toBeVisible();
 await page.screenshot({path:`${dir}/onboarding-docs.png`,fullPage:true,animations:'disabled'});
 const response=await context.request.get('http://127.0.0.1:5198/templates/onboarding.md');expect(response.ok()).toBe(true);const markdown=await response.text();
 for(const section of ['## What it shows','## Files','## Copy it','## Data','## Components used','## Layout','## Motion and reduced motion','## Right to left','## Accessibility'])expect(markdown).toContain(section);
 for(const contract of ['gap-late','gap-early','gap-midday','gap-speed','gap-custom','gap-dietary','onboarding-demo/','squadmate','finished state at once'])expect(markdown).toContain(contract);
 await writeFile(`${dir}/onboarding-public-docs.md`,markdown);
 await writeFile(`${dir}/docs-result.json`,JSON.stringify({url:response.url(),status:response.status(),result:'pass',checked:'Rendered component links and public Markdown: README sections, all sample gap defaults, applied-gap effects, visual-reference link, RTL and reduced-motion guidance.'},null,2));
 console.log('PASS rendered onboarding docs links and public Markdown contract');await context.close();
}finally{await browser.close();}
