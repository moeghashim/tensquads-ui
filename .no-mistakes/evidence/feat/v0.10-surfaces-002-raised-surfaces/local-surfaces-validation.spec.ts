import { writeFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { openPreview, waitForAnimationsToSettle } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M95CZR2P7J1GM5VVBB1GZZ23/surfaces';
const routes = ['/dashboards/home', '/dashboards/admin', '/templates', ...['app-shell','dashboard','list','list-detail','settings','chat','team-board'].map(n=>`/templates/${n}`), '/chat', ...['Card','StatTile','GoalCard','LiveRuns','TaskQueue','BulkGeneration','WorkflowCard','RunWaterfall','Sidebar','Badge'].map(n=>`/components/${n}`)];
for (const route of routes) test(`surface presentation ${route}`, async ({ page }) => {
 test.setTimeout(90_000);
 const observations = [];
 for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
  const state = { locale, direction: locale === 'ar' ? 'rtl' as const : 'ltr' as const, theme };
  await page.setViewportSize({width:1440,height:900});
  await openPreview(page,state,route);
  await expect(page.locator('h1').first()).toBeVisible();
  if(locale==='ar') await expect(page.locator('main')).toContainText(/[\u0600-\u06FF]{2,}/);
  if(route.startsWith('/templates/')) await expect(page.frameLocator('.stage-frame').locator('html')).toHaveAttribute('data-hydrated','true');
  await waitForAnimationsToSettle(page);
  const slug = `${route.slice(1).replaceAll('/','-')}-${locale}-${theme}`;
  const axe = await new AxeBuilder({page}).analyze();
  expect(axe.violations, `${slug} accessibility`).toEqual([]);
  for(const width of [1440,390]) {
   await page.setViewportSize({width,height:900});
   if(width===390 && route.startsWith('/templates/')) await page.locator('.stage-bar').getByRole('radio',{name:locale==='ar'?'٣٩٠ بكسل':'390px',exact:true}).click();
   await waitForAnimationsToSettle(page);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth),`${slug} overflow`).toBeLessThanOrEqual(width);
   if(route.startsWith('/templates/') && width===390) expect(await page.frameLocator('.stage-frame').locator('html').evaluate(()=>document.documentElement.scrollWidth),'template inner overflow').toBeLessThanOrEqual(390);
   await page.screenshot({path:`${evidence}/${slug}-${width}.png`,fullPage:true,animations:'disabled'});
  }
  // Keep observations of the actual painted elements for visual review against D51.
  for (const frame of page.frames()) observations.push({locale,theme,url:frame.url(),surfaces:await frame.locator('.ts-card,.ts-card__body,.ts-stat-tile,.ts-goal-card,.ts-live-runs,.ts-task-queue,.ts-bulk-generation,.ts-workflow-card,.ts-waterfall,.ts-chat,.template-shell__panel,.dashboard-panel,.template-shell__sidebar,.ts-segmented-control').evaluateAll(elements=>elements.map(el=>{
   const s=getComputedStyle(el); let p=el.parentElement; while(p && getComputedStyle(p).backgroundColor==='rgba(0, 0, 0, 0)') p=p.parentElement;
   return {class:el.className,variant:el.getAttribute('data-variant'),fill:s.backgroundColor,under:p?getComputedStyle(p).backgroundColor:null,border:s.borderTopWidth,shadow:s.boxShadow,visible:el.getBoundingClientRect().width>0};
  }))});
 }
 await writeFile(`${evidence}/${route.slice(1).replaceAll('/','-')}.json`,JSON.stringify(observations,null,2));
});
