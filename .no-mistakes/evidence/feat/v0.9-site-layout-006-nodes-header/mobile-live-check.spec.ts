import { expect, test } from '@playwright/test';
import { openPreview, expectNoHorizontalScroll, waitForAnimationsToSettle } from './helpers/preview';

// Oracle: D50 and task 006 require header Search to select the page's palette,
// mobile actions to remain operable, and reduced-motion keyboard operation.
const evidence = '~/.no-mistakes/evidence/01M93AH8AE2HWR6FY7TGNYWGKE';
test('mobile Search opens the correct palette and returns focus; reduced motion builder actions work', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const route of ['/', '/nodes', '/nodes/support']) {
    await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},route);
    const search = page.getByRole('button',{name:'Search ⌘K',exact:true});
    await search.click();
    const dialog = page.getByRole('dialog',{name:route === '/' ? 'Search' : 'Search workflow',exact:true});
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    if (route !== '/') {
      await expect(dialog.getByRole('option',{name:/Add a step/})).toBeVisible();
      await expect(dialog.getByRole('option',{name:'Components',exact:true})).toBeVisible();
    }
    await waitForAnimationsToSettle(page);
    await expect(page.locator('[data-starting-style], [data-ending-style]')).toHaveCount(0);
    console.log(route, await dialog.evaluate(el => {const r=el.getBoundingClientRect(); const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return {bounds:r.toJSON(),hit:hit?.outerHTML.slice(0,300),containsHit:el.contains(hit)};}));
    await page.screenshot({path:`${evidence}/mobile-search-${route === '/' ? 'home' : route.slice(1).replaceAll('/','-')}.png`,fullPage:false});
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(search).toBeFocused();
    await expectNoHorizontalScroll(page);
  }
  const actions = page.getByRole('button',{name:'Workflow actions',exact:true});
  await actions.click();
  await page.getByRole('menuitemcheckbox',{name:'Guide',exact:true}).click();
  await expect(page.locator('.builder-guide')).toBeHidden();
  await expect(page.getByRole('menuitemcheckbox',{name:'Guide',exact:true})).not.toBeChecked();
  await page.getByRole('menuitem',{name:/Tidy layout/}).click();
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(actions).toBeFocused();
  await actions.click();
  await page.getByRole('menuitem',{name:'Pause',exact:true}).click();
  await expect(page.locator('.builder-status')).toHaveText('Paused');
  await actions.click();
  await page.getByRole('menuitem',{name:'Resume',exact:true}).click();
  await expect(page.locator('.builder-status')).toHaveText('Running');
  await page.screenshot({path:`${evidence}/mobile-builder-reduced-motion.png`,fullPage:false});
});
