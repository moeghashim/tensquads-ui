import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const dir = '~/.no-mistakes/evidence/01M98EZDVHH1X1Q1RN2P3KSVA6';
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:1440,height:900}});
const observations = [];
async function open(path) {
  await page.goto('http://127.0.0.1:5197'+path);
  await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
  await page.evaluate(()=>document.fonts.ready);
}
async function shot(name, locator=page) {
  await locator.screenshot({path:`${dir}/${name}.png`, animations:'disabled'});
}
try {
  await open('/components/RecordTable?locale=en&theme=light');
  const card=page.getByTestId('record-table-agent-card');
  await card.scrollIntoViewIfNeeded();
  for(const state of ['done','running','queued','failed']) await expect(card.locator(`[data-agent-state="${state}"]`)).toBeVisible();
  for(const label of ['Running','Queued','Failed']) await expect(card.getByText(label,{exact:true})).toBeVisible();
  const text=card.locator('.ts-rt-agent-text');
  await expect(text).toHaveAttribute('title',await text.textContent());
  await expect(card.locator('[data-slot="record-table-agent-coverage"]')).toHaveText('1 of 4');
  await shot('record-table-four-agent-states',card);
  await card.getByRole('button',{name:'Run Arabic description'}).click();
  await expect(page.getByText('agent-run',{exact:true})).toBeVisible();
  await card.getByRole('button',{name:'Pause Arabic description'}).click();
  await expect(page.getByText('agent-pause',{exact:true})).toBeVisible();
  await card.getByRole('button',{name:/Retry Arabic description/}).click();
  await expect(card.locator('[data-row-id="p-03"] [data-agent-state="running"]')).toBeVisible();
  await expect(page.getByText('retry:p-03',{exact:true})).toBeVisible();
  observations.push('RecordTable demo: all four worded states rendered; completed text title preserved; coverage 1 of 4; Run, Pause and Retry reached host callbacks.');

  await open('/templates/products?locale=en&theme=light&frame=true');
  const grid=page.getByRole('grid',{name:'Products',exact:true});
  const coverage=grid.locator('[data-slot="record-table-agent-coverage"]');
  await expect(coverage).toHaveText('28 of 40');
  await grid.getByRole('button',{name:'Run Arabic description'}).click();
  await expect(grid.locator('[data-agent-state="running"]').first()).toBeVisible();
  await shot('products-running');
  await expect(grid.getByRole('button',{name:'Run Arabic description'})).toBeVisible({timeout:10000});
  await expect(coverage).toHaveText('39 of 40');
  await page.getByRole('searchbox',{name:'Search products'}).fill('COF-0402');
  await expect(grid.locator('[data-agent-state="failed"]')).toContainText('Failed');
  await shot('products-failed-retry');
  await grid.getByRole('button',{name:/Retry/}).click();
  await expect(grid.locator('[data-agent-state="running"]')).toBeVisible();
  await expect(grid.locator('[data-agent-state="done"]')).toBeVisible();
  await expect(grid.getByRole('button',{name:'Run Arabic description'})).toBeVisible();
  await page.getByRole('searchbox',{name:'Search products'}).fill('');
  await expect(coverage).toHaveText('40 of 40');
  await shot('products-completed');
  observations.push('Products full scripted run completed without credentials: coverage 28 of 40 → 39 of 40 with one failed row; Retry changed that row running → done and coverage reached 40 of 40.');

  await page.getByRole('button',{name:'Columns',exact:true}).click();
  const panel=page.getByRole('dialog',{name:'Columns',exact:true});
  await panel.getByRole('switch',{name:'Category',exact:true}).click();
  await expect(grid.getByRole('columnheader',{name:'Category',exact:true})).toHaveCount(0);
  await panel.getByRole('switch',{name:'Category',exact:true}).click();
  await expect(grid.getByRole('columnheader',{name:'Category',exact:true})).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Add product',exact:true}).click();
  await page.getByRole('searchbox',{name:'Search products'}).fill('NEW-0041');
  await expect(grid.locator('[data-row-id="p-41"]')).toBeVisible();
  await expect(grid.locator('[data-agent-state="queued"]')).toBeVisible();
  observations.push('Products column chooser hid and restored Category; Add product created NEW-0041 with a queued description.');

  for(const locale of ['en','ar']) for(const theme of ['light','dark']) for(const width of [1440,390]) {
    await page.setViewportSize({width,height:900});
    await open(`/templates/products?locale=${locale}&theme=${theme}&frame=true`);
    await expect(page.locator('html')).toHaveAttribute('dir',locale==='ar'?'rtl':'ltr');
    if(locale==='ar') await expect(page.locator('[data-row-id="p-01"] [data-col="price"]')).toContainText('٨٩٠');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    await shot(`products-${locale}-${theme}-${width}`);
  }
  observations.push('Products direct preview rendered en/ar × light/dark at 1440/390px; Arabic used RTL and Arabic-Indic prices; document had no horizontal overflow.');
  await writeFile(`${dir}/product-observations.json`,JSON.stringify(observations,null,2));
  console.log(observations.join('\n'));
} catch(error) {
  await shot('extra-check-failure');
  throw error;
} finally {
  await browser.close();
}
