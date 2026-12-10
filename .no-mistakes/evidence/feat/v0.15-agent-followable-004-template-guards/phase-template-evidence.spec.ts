import { readFileSync, writeFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openPreview, expectNoHorizontalScroll, waitForAnimationsToSettle } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9EJZN86ZZ8DBJ7875DTDBMQ';
const names = ['app-shell','dashboard','list','list-detail','products','settings','chat','team-board','onboarding'];
const sections = [['Copy it','code'],['Layout','layout'],['Motion and reduced motion','motion']] as const;
const normalize = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/```[^\n]*\n/g,'').replace(/`/g,'').replace(/\s+/g,' ').trim();
for (const name of names) {
 test(`${name}: README instructions render faithfully in English/Arabic, both themes and mobile`, async ({page, request}) => {
  test.setTimeout(90000);
  const readme = readFileSync(`templates/${name}/README.md`, 'utf8');
  const records = [];
  for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
   await page.setViewportSize({width:1440,height:900});
   await openPreview(page,{locale,direction:locale === 'en' ? 'ltr':'rtl',theme},`/templates/${name}`);
   for (const [heading,id] of sections) {
    const body = readme.split(`## ${heading}\n`)[1]?.split('\n## ')[0]?.trim();
    expect(body).toBeTruthy();
    expect(normalize(await page.locator(`#${id} .doc-sec__lead`).innerText())).toBe(normalize(body!));
   }
   const response = await request.get(`/templates/${name}.md?locale=${locale}`);
   expect(response.ok()).toBe(true);
   const twin = await response.text();
   for (const [heading] of sections) {
    const expected = readme.split(`## ${heading}\n`)[1]?.split('\n## ')[0]?.trim();
    expect(normalize(twin)).toContain(normalize(expected!));
   }
   await waitForAnimationsToSettle(page);
   const violations = (await new AxeBuilder({page}).analyze()).violations;
   writeFileSync(`${evidence}/${name}-${locale}-${theme}-axe.json`, JSON.stringify(violations,null,2));
   expect.soft(violations).toEqual([]);
   if (locale === 'en' && theme === 'light') await page.screenshot({path:`${evidence}/${name}-desktop.png`,fullPage:true,animations:'disabled'});
   await expectNoHorizontalScroll(page);
   if (name === 'onboarding') {
    await page.screenshot({path:`${evidence}/onboarding-${locale}-${theme}-mobile.png`,fullPage:true,animations:'disabled'});
   }
   records.push({route:`/templates/${name}`,locale,theme,desktop:1440,mobile:390,readmeSections:sections.map(s=>s[0]),markdownStatus:response.status(),horizontalOverflow:false,axeViolations:violations.length});
   if(name === 'onboarding' && locale === 'en' && theme === 'light') writeFileSync(`${evidence}/onboarding-live.md`,twin);
  }
  if (name === 'onboarding') {
   await page.setViewportSize({width:1440,height:900});
   await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/templates/onboarding');
   await page.locator('.stage-bar').getByRole('radio',{name:'Code',exact:true}).click();
   await page.locator('.stage-box').getByRole('button',{name:'assets/cafe-cortado-320.webp',exact:true}).click();
   await expect(page.locator('.stage-box').getByRole('link',{name:'Image: assets/cafe-cortado-320.webp',exact:true})).toBeVisible();
   await page.screenshot({path:`${evidence}/onboarding-code-asset.png`,fullPage:true,animations:'disabled'});
  }
  writeFileSync(`${evidence}/${name}-live-contract.json`,JSON.stringify(records,null,2));
 });
}
