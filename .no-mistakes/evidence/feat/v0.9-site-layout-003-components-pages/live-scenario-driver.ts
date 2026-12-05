import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openPreview, waitForAnimationsToSettle, expectSharedInlineEdges } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M93004S2CBPPXS0C4Q3M3QY2';
for (const route of ['/components', '/components/Timeline']) {
 test(`visual accessibility and responsive docs ${route}`, async ({page}) => {
  test.setTimeout(120000);
  for (const locale of ['en','ar'] as const) for (const theme of ['light','dark'] as const) {
   const direction = locale === 'ar' ? 'rtl' : 'ltr';
   await page.setViewportSize({width:1440,height:900});
   await openPreview(page,{locale,direction,theme},route);
   await waitForAnimationsToSettle(page);
   await expectSharedInlineEdges(page,route,1440,direction,{start:0,end:1440});
   expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
   await page.screenshot({path:`${evidence}/${route.split('/').filter(Boolean).join('-')}-${locale}-${theme}-1440.png`,animations:'disabled'});
   await page.setViewportSize({width:390,height:844});
   await expectSharedInlineEdges(page,route,390,direction,{start:0,end:390});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
   await page.screenshot({path:`${evidence}/${route.split('/').filter(Boolean).join('-')}-${locale}-${theme}-390.png`,animations:'disabled'});
   expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  }
 });
}
test('keyboard stage controls copy actions and mobile docs drawer', async ({page,context})=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1440,height:900});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/Checkbox');
 const actions = page.locator('.doc-actions');
 for (const [index,label] of ['Copy prompt','Copy code','Copy page'].entries()) {
  const button=actions.getByRole('button').nth(index);
  await expect(button).toHaveAccessibleName(label);
  await button.focus(); await button.press('Enter');
  await expect(button).toHaveAttribute('data-copied','');
  const text=await page.evaluate(()=>navigator.clipboard.readText());
  expect(text).toContain('Checkbox');
  if(label==='Copy page') expect(text).toContain('#');
 }
 const stage=page.locator('.stage-box');
 for(const [label,attribute,value] of [['العربية','dir','rtl'],['Dark','data-theme','dark'],['390px','data-stage-width','phone']] as const){
  const radio=stage.getByRole('radio',{name:label,exact:true});
  await radio.focus(); await radio.press('Space');
  await expect(radio).toBeChecked();
  await expect(stage.locator('.stage-canvas--component')).toHaveAttribute(attribute,value);
 }
 await stage.getByRole('radio',{name:'Code',exact:true}).focus();
 await page.keyboard.press('Space'); await expect(stage.locator('.code-card')).toBeVisible();
 await stage.getByRole('radio',{name:'OpenUI',exact:true}).focus();
 await page.keyboard.press('Space'); await expect(stage.locator('.code-card')).toBeVisible();
 await stage.getByRole('radio',{name:'Preview',exact:true}).focus();
 await page.keyboard.press('Space'); await expect(stage.locator('iframe')).toBeVisible();
 await page.setViewportSize({width:390,height:844});
 const menu=page.locator('.site-header').getByRole('button',{name:'Menu',exact:true});
 await menu.focus(); await menu.press('Enter');
 const dialog=page.getByRole('dialog'); await expect(dialog).toBeVisible();
 const filter=dialog.getByRole('searchbox',{name:'Filter components'}); await filter.fill('Timeline');
 await dialog.getByRole('link',{name:'Timeline',exact:true}).click();
 await expect(page.locator('main h1')).toHaveText('Timeline'); await expect(dialog).toHaveCount(0);
 await page.screenshot({path:`${evidence}/mobile-drawer-navigation-reduced-motion.png`,animations:'disabled'});
});
for(const name of ['Palette','RunWaterfall']) test(`phone ${name} portal and detail focus remain in frame`,async({page})=>{
 await page.setViewportSize({width:1440,height:900});

  await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},`/components/${name}`);
  const stage=page.locator('.stage-box'); await stage.getByRole('radio',{name:'390px'}).click();
  for(const expanded of [false,true]){
   console.log(name, expanded, 'starting');
   if(expanded) await stage.getByRole('button',{name:'Expand'}).click();
   const frame=page.frameLocator('iframe.comp-stage-phone');
   await expect(frame.locator('html')).toHaveAttribute('data-hydrated','true');
   if(name==='Palette'){
    const item=frame.locator('.ts-palette__item').first(); await item.scrollIntoViewIfNeeded();
    const box=await item.boundingBox(); expect(box).not.toBeNull();
    await page.mouse.move(box!.x+20,box!.y+15); await page.mouse.down(); await page.mouse.move(box!.x+55,box!.y+40,{steps:8});
    await expect(frame.locator('.ts-palette__ghost')).toBeVisible();
    await expect(page.locator('.ts-palette__ghost')).toHaveCount(0);
    await page.screenshot({path:`${evidence}/palette-phone-${expanded?'expanded':'inline'}-drag.png`,animations:'disabled'});
    const surface=await frame.locator('.canvas-preview__surface').boundingBox();
    await page.mouse.move(surface!.x+surface!.width-15,surface!.y+220,{steps:8});
    await page.mouse.up(); await expect(frame.locator('.ts-palette__ghost')).toHaveCount(0);
    await expect(frame.locator('.palette-preview')).toHaveAttribute('data-last-source','mouse');
   }else{
    for (let initial = 0; initial < 5 && await frame.getByRole('dialog').count(); initial++) {
     await frame.getByRole('dialog').last().getByRole('button', {name:/Close/}).first().press('Escape');
    }
    await expect(frame.getByRole('dialog')).toHaveCount(0);
    console.log('RunWaterfall selecting');
    const row=frame.getByRole('row',{name:/Plan research scope/}).first();
    await row.click(); console.log('row clicked');
    const detail=frame.getByRole('dialog').filter({hasText:'Plan research scope'}).first();
    await expect(detail).toBeVisible();
    await page.screenshot({path:`${evidence}/runwaterfall-phone-${expanded?'expanded':'inline'}-detail.png`,animations:'disabled'});
    const close=detail.getByRole('button',{name:/Close/}).first(); await close.focus(); await close.press('Escape');
    await expect(detail).toHaveCount(0); await expect(row).toBeFocused();
   }
   console.log(name, expanded, 'closing');
   if(expanded) await page.getByRole('dialog',{name,exact:true}).getByRole('button',{name:'Close',exact:true}).click();
  }
});
