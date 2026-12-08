import { writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openPreview, waitForAnimationsToSettle } from './helpers/preview';

const evidence = '~/.no-mistakes/evidence/01M9B3KR42MR0AC87CR8BNGY05';

// Oracles: task 002 ordered states and owner naming; D56 requires v2 raster portraits.
test('StageTrack boundary jumps and keyboard selection keep states and owner correct; D56 portraits render', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await openPreview(page, {locale:'en',direction:'ltr',theme:'light'}, '/components/StageTrack');
  const track = page.getByRole('region', {name:'Interactive stage track',exact:true});
  const choice = page.getByRole('radiogroup', {name:'Stage',exact:true});
  const snapshots: unknown[] = [];
  for (const [stage, names, title, owner] of [
    ['Launch', ['Idea, done','Market, done','Website, done','Menu, done','Launch, current'], 'Ready to launch','Rio · Marketing'],
    ['Idea', ['Idea, current','Market, upcoming','Website, upcoming','Menu, upcoming','Launch, upcoming'], 'Getting to know your idea','Petra · Lead'],
    ['Market', ['Idea, done','Market, current','Website, upcoming','Menu, upcoming','Launch, upcoming'], 'Researching your market','Machu · Market researcher'],
  ] as const) {
    await choice.getByRole('radio',{name:stage,exact:true}).click();
    await expect(track.locator('[aria-current="step"]')).toHaveCount(1);
    for (const name of names) await expect(track.getByRole('listitem',{name,exact:true})).toBeVisible();
    await expect(track.getByRole('heading',{name:title,exact:true})).toBeVisible();
    await expect(track.getByText(owner,{exact:true})).toBeVisible();
    snapshots.push({stage,names:await track.getByRole('listitem').evaluateAll(items=>items.map(item=>({name:item.getAttribute('aria-label'),current:item.getAttribute('aria-current')})))});
  }
  await choice.getByRole('radio',{name:'Market',exact:true}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(track.getByRole('listitem',{name:'Website, current',exact:true})).toHaveAttribute('aria-current','step');
  await expect(choice.getByRole('radio',{name:'Website',exact:true})).toBeFocused();
  await waitForAnimationsToSettle(page);
  const animations = await track.evaluate(root=>root.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>({target:(a.effect as KeyframeEffect).target?.closest('li')?.getAttribute('aria-label'),iterations:a.effect?.getTiming().iterations})));
  expect(animations.length).toBeGreaterThan(0);
  expect(animations.every(a=>a.target==='Website, current')).toBe(true);
  const portraits = await track.getByRole('img').evaluateAll(images=>images.map(image=>({name:image.getAttribute('aria-label')??image.getAttribute('alt'),rasterPortrait:image instanceof HTMLImageElement ? !image.src.startsWith('data:image/svg+xml') && image.complete && image.naturalWidth>0 : Boolean(image.querySelector('image')),drawing:image instanceof HTMLImageElement ? image.src.startsWith('data:image/svg+xml') : Boolean(image.querySelector('svg path'))})));
  await track.screenshot({path:`${evidence}/stage-track-boundary-keyboard.png`,animations:'disabled'});
  await writeFile(`${evidence}/stage-track-live-observations.json`,JSON.stringify({snapshots,keyboard:'ArrowRight moves Market to Website and focuses Website',animations,portraits},null,2));
  expect(portraits.every(p=>p.rasterPortrait), 'D56: every owner must show its v2 portrait, not the previous vector drawing').toBe(true);
});

// D58 fades only; this observes the complete rendered subtree, including Squadmate.
test('StageTrack OS reduced motion leaves no continuing owner or rail transforms', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/StageTrack');
  const track=page.getByRole('region',{name:'Interactive stage track',exact:true});
  const observations: unknown[]=[];
  for (const stage of ['Website','Launch','Idea','Market']) {
    if(stage!=='Website') await page.getByRole('radiogroup',{name:'Stage',exact:true}).getByRole('radio',{name:stage,exact:true}).click();
    await waitForAnimationsToSettle(page);
    const running=await track.evaluate(root=>root.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>({frames:(a.effect as KeyframeEffect).getKeyframes(),iterations:a.effect?.getTiming().iterations})));
    observations.push({stage,running});
    expect(running).toEqual([]);
  }
  await track.screenshot({path:`${evidence}/stage-track-reduced-motion.png`,animations:'disabled'});
  await writeFile(`${evidence}/stage-track-reduced-motion-observations.json`,JSON.stringify(observations,null,2));
});
