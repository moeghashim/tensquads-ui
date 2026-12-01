const { createRequire } = require('node:module');
const { writeFileSync } = require('node:fs');
const req = createRequire(process.cwd() + '/package.json');
const { chromium, expect } = req('@playwright/test');
const AxeBuilder = req('@axe-core/playwright').default;
const out = '~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9';
const origin = 'http://127.0.0.1:5194';
// Public catalog inventory and grouping, specified by the existing catalog contract.
const groups = [
['Button','Menu','Tooltip','Chip','SegmentedControl'],
['Input','Field','DateRangePicker','Switch','Form'],
['Badge','Dialog','EmptyState'],
['StatTile','BarChart','Bars','Distribution','DataTable','Card'],
['Chat','ChatReply','ChatLauncher','ApprovalCard','OwnerMessageView','Squadmate'],
['PageHeader','Sidebar','ThemeToggle','Toolbar','CommandPalette'],
['Node','Canvas','Palette','Inspector','MiniMap','WorkflowCard']
];
const expected = groups.flat();
const report = { surface: origin, oracle: 'v0.5-site task 004; PLAN D32, D36, D40; public catalog inventory', checks: [] };
(async () => {
 const browser = await chromium.launch();
 try {
  for (const locale of ['en','ar']) for (const theme of ['light','dark']) {
   const dir = locale === 'ar' ? 'rtl' : 'ltr';
   const query = `locale=${locale}&dir=${dir}&theme=${theme}`;
   const context = await browser.newContext({ viewport: {width:1440,height:900} });
   const page = await context.newPage();
   const errors = []; page.on('pageerror', e => errors.push(e.message));
   const open = async () => {
    await page.goto(`${origin}/components?${query}`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.component-card')).toHaveCount(36);
    await expect(async () => {
     await page.getByRole('tab').nth(1).click();
     await expect(page.getByRole('tab').nth(1)).toHaveAttribute('aria-selected','true');
    }).toPass();
    await page.getByRole('tab').first().click();
    await expect(page.locator('.component-card')).toHaveCount(36);
   };
   await open();
   for (const width of [1440,390]) {
    await page.setViewportSize({width,height:900});
    await expect.poll(() => page.locator('.component-card__specimen').evaluateAll(es => es.every(e => e.children.length > 0 && e.getBoundingClientRect().height > 0))).toBe(true);
    const names = await page.locator('.idx-card__title-row strong').allTextContents();
    expect([...names].sort()).toEqual([...expected].sort());
    expect(new Set(names).size).toBe(36);
    const dimensions = await page.evaluate(() => ({width:innerWidth,scroll:document.documentElement.scrollWidth}));
    expect(dimensions.scroll).toBeLessThanOrEqual(width);
    const axe = await new AxeBuilder({page}).analyze();
    expect(axe.violations).toEqual([]);
    await page.screenshot({path:`${out}/components-${locale}-${theme}-${width}.png`,fullPage:width===1440,animations:'disabled'});
    report.checks.push({locale,theme,width,inventory:names,dimensions,axeViolations:axe.violations, screenshot:`components-${locale}-${theme}-${width}.png`});
   }
   const tabs = page.getByRole('tab');
   for(let i=0;i<groups.length;i++) {
    await tabs.nth(i+1).click();
    await expect(page.locator('.component-card')).toHaveCount(groups[i].length);
    expect((await page.locator('.idx-card__title-row strong').allTextContents()).sort()).toEqual([...groups[i]].sort());
   }
   // Boundary: selected group + impossible search must recover to the selected group.
   const filter=page.getByRole('searchbox');
   await filter.fill('___no_matching_component___');
   await expect(page.locator('.component-card')).toHaveCount(0);
   await expect(page.getByRole('status')).toHaveText(locale==='ar'?'لا توجد مكوّنات تطابق البحث.':'No components match your search.');
   await page.screenshot({path:`${out}/empty-${locale}-${theme}.png`});
   await filter.clear();
   await expect(page.locator('.component-card')).toHaveCount(6);
   await page.screenshot({path:`${out}/workflow-${locale}-${theme}-390.png`,fullPage:true,animations:'disabled'});
   await tabs.first().click();
   await expect(page.locator('.component-card')).toHaveCount(36);
   await filter.fill('  dAtErAnGePiCkEr  ');
   await expect(page.locator('.component-card')).toHaveCount(1);
   await expect(page.locator('.idx-card__title-row strong')).toHaveText('DateRangePicker');
   await filter.clear();
   // Follow every public card with actual browser navigation and verify selected URL state.
   const links = await page.locator('.component-card').evaluateAll(es => es.map(e=>({name:e.querySelector('strong').textContent,href:e.href})));
   for (const link of links) {
    const response = await page.goto(link.href);
    expect(response.status()).toBe(200);
    await expect(page.getByRole('heading',{level:1,name:link.name,exact:true})).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang',locale);
    await expect(page.locator('html')).toHaveAttribute('dir',dir);
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    expect(new URL(page.url()).search).toBe('?'+query);
   }
   const md = await page.request.get(`${origin}/components.md?locale=${locale}`);
   expect(md.status()).toBe(200);
   expect(md.headers()['content-type']).toContain('text/markdown');
   const text=await md.text();
   for(const name of expected) expect(text).toContain(`/components/${name}.md`);
   writeFileSync(`${out}/components-${locale}.md`,text);
   await open();
   const creditsTitle=locale==='ar'?'شكر وتقدير':'Credits';
   await page.getByRole('contentinfo').getByRole('link',{name:creditsTitle,exact:true}).click();
   const credits=page.getByRole('region',{name:creditsTitle});
   await expect(credits.getByRole('link')).toHaveText(['UI SDK','Agent-UI','OpenUI','UI Stacks']);
   await credits.scrollIntoViewIfNeeded();
   await page.screenshot({path:`${out}/credits-${locale}-${theme}.png`});
   expect(errors).toEqual([]);
   report.checks.push({locale,theme,groups:'all 7 memberships correct',search:'empty recovery and trimmed mixed-case match',destinations:links,markdown:{status:md.status(),contentType:md.headers()['content-type']},credits:'four projects visible, locale and theme preserved',pageErrors:errors});
   await context.close();
  }
  report.result='pass';
 } catch(e) { report.result='fail';report.error=e.stack;process.exitCode=1; }
 finally { await browser.close();writeFileSync(`${out}/live-index-results.json`,JSON.stringify(report,null,2)); }
 console.log(JSON.stringify({result:report.result,error:report.error,checks:report.checks.length}));
})();
