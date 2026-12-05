import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M933005M2FKAN81YJQSJA6K7';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read','clipboard-write'], colorScheme:'dark' });
const page = await context.newPage();
const observations=[];
async function open(name, theme='light') {
 await page.goto(`http://127.0.0.1:5198/components/${name}?locale=en&dir=ltr&theme=${theme}`);
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
}
async function shot(name) { await page.screenshot({path:`${evidence}/${name}.png`, animations:'disabled'}); }
try {
 await open('Timeline');
 const headings=await page.locator('main').getByRole('heading').evaluateAll(nodes=>nodes.map(n=>({level:Number(n.tagName.slice(1)),text:n.textContent.trim()})));
 expect(headings[0]).toEqual({level:1,text:'Timeline'});
 expect(headings[1]).toEqual({level:2,text:'Live examples'});
 for(let i=1;i<headings.length;i++) expect(headings[i].level).toBeLessThanOrEqual(headings[i-1].level+1);
 observations.push({scenario:'Heading navigation presents page title, live examples, then nested example and reference headings',headings});
 await shot('timeline-desktop');
 await page.getByRole('button',{name:'Copy prompt',exact:true}).first().click();
 await expect(page.locator('.doc-actions').getByRole('status').first()).toHaveText('Copied');
 const clipboard=await page.evaluate(()=>navigator.clipboard.readText());
 expect(clipboard).toContain('Use Timeline from @tensquads/ui/react');
 observations.push({scenario:'Real clipboard copy reports an accessible confirmation',clipboard,status:await page.locator('.doc-actions').getByRole('status').first().textContent()});
 await shot('copy-prompt-confirmation');
 for (const phone of [false,true]) for(const expanded of [false,true]) {
  await open('ThemeToggle');
  const stage=page.locator('.stage-box');
  await stage.getByRole('radio',{name:'Dark',exact:true}).click();
  expect(new URL(page.url()).searchParams.get('theme')).toBe('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await stage.getByRole('radio',{name:'Light',exact:true}).click();
  if(phone) await stage.getByRole('radio',{name:'390px',exact:true}).click();
  if(expanded) await stage.getByRole('button',{name:'Expand',exact:true}).click();
  const canvas=expanded?page.locator('.sl-expand-dialog__canvas'):page.locator('.stage-canvas--component');
  const example=phone?page.frameLocator('iframe.comp-stage-phone').locator('body'):canvas;
  await example.getByRole('button',{name:'Switch to dark theme',exact:true}).click();
  await expect(page).toHaveURL(/theme=dark/);
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(canvas).toHaveAttribute('data-theme','dark');
  await expect(example.getByRole('button',{name:'Switch to light theme',exact:true})).toBeVisible();
  if(phone && expanded) await shot('theme-toggle-phone-expanded-dark');
  await example.getByRole('button',{name:'Switch to light theme',exact:true}).click();
  await expect(page).toHaveURL(/theme=light/);
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  observations.push({scenario:'Theme toolbar stays local; example follows recorded site-theme decision in both directions',phone,expanded,finalURL:page.url()});
 }
 await open('ThemeToggle','system');
 await expect(page.locator('.stage-canvas--component')).not.toHaveAttribute('data-theme');
 await expect(page.locator('.stage-canvas--component').getByRole('button',{name:'Switch to light theme'})).toBeVisible();
 await page.emulateMedia({colorScheme:'light'});
 await expect(page.locator('.stage-canvas--component').getByRole('button',{name:'Switch to dark theme'})).toBeVisible();
 observations.push({scenario:'System theme follows OS changes without a forced stage theme attribute'});
 await open('Inspector');
 await page.getByRole('button',{name:'Evaluate',exact:true}).click();
 await expect(page.getByRole('region',{name:'Live examples'}).getByRole('status')).toContainText('Evaluation started');
 observations.push({scenario:'Inspector actions update their own live status despite page copy-status regions',status:await page.getByRole('region',{name:'Live examples'}).getByRole('status').textContent()});
 await shot('inspector-action-status');
} finally {
 await writeFile(`${evidence}/live-observations.json`,JSON.stringify(observations,null,2));
 await browser.close();
}
