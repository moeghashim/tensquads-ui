import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { builderCopy } from '../templates/workflow-builder/copy';
import { expectAccessible, openPreview } from './helpers/preview';

const evidence = '~/.no-mistakes/evidence/01M9ESX7210A0A4CKH685TATAB';

for (const locale of ['en', 'ar'] as const) {
  test(`edited synthetic Support graph has distinct phone, desktop, jump and connection names (${locale})`, async ({ page }) => {
    const copy = builderCopy[locale];
    const end = locale === 'en' ? 'End' : 'النهاية';
    const reserved = locale === 'en' ? 'End (1)' : 'النهاية (١)';
    const names = locale === 'en' ? ['End (2)', 'End (3)', reserved] : ['النهاية (٢)', 'النهاية (٣)', reserved];
    const start = locale === 'en' ? 'Start' : 'البداية';
    const transform = locale === 'en' ? 'Transform' : 'تحويل';
    await page.setViewportSize({width:390,height:844});
    await openPreview(page, {locale, direction: locale === 'ar' ? 'rtl' : 'ltr', theme:'light'}, '/nodes/support');
    for (let i=0; i<2; i++) {
      await page.getByRole('button', {name:copy.palette, exact:true}).click();
      await page.locator('#builder-palette').getByRole('button', {name:copy.paletteLabels.end,exact:true}).click();
    }
    await page.getByRole('button', {name:copy.inspector,exact:true}).click();
    await page.getByRole('textbox',{name:copy.title,exact:true}).fill(reserved);
    const flow = page.getByRole('region',{name:copy.stepsLabel,exact:true});
    for (const name of names) await expect(flow.getByRole('button',{name,exact:true})).toHaveCount(1);
    await expectAccessible(page);
    await page.screenshot({path:`${evidence}/phone-inspector-${locale}.png`,fullPage:true,animations:'disabled'});
    await page.keyboard.press('Escape');
    await page.getByRole('button', {name:copy.palette,exact:true}).click();
    await page.locator('#builder-palette').getByRole('button', {name:transform,exact:true}).click();
    await flow.getByRole('button',{name:start,exact:true}).click();
    await page.getByRole('button', {name:copy.inspector,exact:true}).click();
    await page.getByRole('combobox',{name:`+ ${copy.connect}`,exact:true}).click();
    for (const name of names) await expect(page.getByRole('option',{name,exact:true})).toHaveCount(1);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await flow.getByRole('button',{name:start,exact:true}).focus();
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog',{name:copy.find.title,exact:true});
    for (const name of names) await expect(dialog.getByRole('option',{name:copy.jumpCommand(name),exact:true})).toHaveCount(1);
    await expect(dialog.getByRole('option',{name:copy.addCommand(transform),exact:true})).toHaveCount(1);
    await expect(dialog.getByRole('option',{name:copy.jumpCommand(transform),exact:true})).toHaveCount(1);
    await page.screenshot({path:`${evidence}/distinct-commands-${locale}.png`,fullPage:true,animations:'disabled'});
    await page.keyboard.press('Escape');
    await page.setViewportSize({width:1440,height:900});
    const canvas = page.locator('[data-slot="workflow-canvas-world"]');
    for (const name of [names[0],names[1], `${end}: ${reserved}`]) await expect(canvas.getByRole('option',{name,exact:true})).toHaveCount(1);
    await expect(page.locator('[data-node-id="end"] .ts-node__title')).toHaveText(end);
    await page.screenshot({path:`${evidence}/distinct-desktop-${locale}.png`,fullPage:true,animations:'disabled'});
    await writeFile(`${evidence}/names-${locale}.txt`, await canvas.ariaSnapshot());
  });

  test(`Workflows serves localized demo metrics and opens all three builders (${locale})`, async ({page}) => {
    await page.setViewportSize({width:1440,height:900});
    await openPreview(page,{locale,direction:locale==='ar'?'rtl':'ltr',theme:'dark'},'/workflows');
    const cards = page.locator('.workflow-list__grid').getByRole('article');
    await expect(cards).toHaveCount(3);
    const metrics = cards.getByRole('definition');
    await expect.poll(async () => (await metrics.allTextContents()).map(value => value.replaceAll('\u061c',''))).toEqual(locale==='en' ? ['0','—','—','24','96%','Yesterday','0','—','—'] : ['٠','—','—','٢٤','٩٦٪','أمس','٠','—','—']);
    await page.screenshot({path:`${evidence}/workflows-${locale}-dark.png`,fullPage:true,animations:'disabled'});
    for (const id of ['support','orders','onboarding']) {
      await page.locator(`.workflow-list__grid a[href*="/nodes/${id}"]`).click();
      await expect(page.locator('.builder-stage')).toBeVisible();
      await expect(page.locator('[data-slot="workflow-canvas-world"] [data-node-id]')).not.toHaveCount(0);
      await page.goto(`/workflows?locale=${locale}&theme=dark`);
      await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
    }
  });
}

test('agents fetch README copy instructions, files, actions, edges and stats from the live Markdown endpoints',async({request})=>{
  const results: string[]=[];
  for(const locale of ['en','ar']) {
    const index=await request.get(`/llms.txt?locale=${locale}`);
    expect(index.ok()).toBe(true);
    expect(await index.text()).toContain('/nodes.md');
    expect(await index.text()).toContain('/workflows.md');
    for(const route of ['/nodes','/nodes/support','/nodes/orders','/nodes/onboarding','/workflows']) {
      const response=await request.get(`${route}.md?locale=${locale}`);
      expect(response.ok()).toBe(true);
      expect(response.headers()['content-type']).toContain('text/markdown');
      const body=await response.text();
      expect(body).toContain('## Copy it');
      expect(body).toContain('## Files');
      expect(body).toContain(route==='/workflows'?'Workflows.tsx':'WorkflowBuilder.tsx');
      if(route==='/workflows') {
        expect(body).toContain(locale==='en'?'96%':'٩٦٪');
        expect(body).toContain(locale==='en'?'24':'٢٤');
      } else {
        expect(body).toContain(locale==='en'?'Undo':'تراجع');
        expect(body).toContain('→');
      }
      await writeFile(`${evidence}/${route.slice(1).replaceAll('/','-')}-${locale}.md`,body);
      results.push(`${route}.md?locale=${locale}: HTTP ${response.status()}, README instructions and files, ${route==='/workflows'?'localized stats':'Undo and graph edges'} verified`);
    }
  }
  await writeFile(`${evidence}/markdown-results.txt`,results.join('\n'));
});
