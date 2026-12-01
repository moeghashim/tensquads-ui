import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {openPreview} from './helpers/preview';
const evidence='~/.no-mistakes/evidence/01M8RGK8K35G27EDA9ZNK9MATX';
async function shot(page:any,name:string){await page.screenshot({path:`${evidence}/${name}.png`,fullPage:true});}
async function consumer(page:any,ar=false,reduced=false){await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});await page.goto(`http://127.0.0.1:5188/${ar?'?ar':''}`);await expect(page.getByRole('heading',{level:1})).toBeVisible();await page.evaluate(()=>document.fonts.ready);}
async function observe(page:any){await page.addInitScript(()=>{(window as any).motionEvents=[];const animate=Element.prototype.animate;Element.prototype.animate=function(frames,options){(window as any).motionEvents.push({tag:this.tagName,key:this.getAttribute('data-ts-layout-key'),frames,options});return animate.call(this,frames,options);};});}

test('press feedback contracts and disabled guard on live preview controls',async({page})=>{
 for(const [route,selector] of [['Button','.ts-button'],['Chip','.ts-chip'],['Toolbar','.ts-toolbar__control'],['Sidebar','.ts-sidebar-item']]){
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},`/components/${route}`);
 const control=page.locator(`main ${selector}:not(:disabled):not([data-disabled]):not([aria-disabled="true"])`).first();await control.evaluate(el=>el.scrollIntoView({block:'center'}));await control.hover();const box=await control.boundingBox();expect(box).toBeTruthy();await page.mouse.move(box!.x+box!.width/2,box!.y+box!.height/2);await page.mouse.down();await page.waitForTimeout(200);await shot(page,`press-${route}`);await expect.poll(()=>control.evaluate(el=>getComputedStyle(el).scale)).toBe('0.97');await page.mouse.up();
 }
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/Button');const disabled=page.locator('main button:disabled').first();await disabled.scrollIntoViewIfNeeded();const box=await disabled.boundingBox();await page.mouse.move(box!.x+box!.width/2,box!.y+box!.height/2);await page.mouse.down();expect(await disabled.evaluate(el=>getComputedStyle(el).scale)).toBe('none');await page.mouse.up();
});

test('loading theme and site copy swaps keep control widths and real clipboard content',async({page,context})=>{
 await consumer(page);const loading=page.locator('#loading');const width=(await loading.boundingBox())!.width;await loading.click();await expect(loading).toHaveAttribute('data-pending','');expect((await loading.boundingBox())!.width).toBeCloseTo(width,1);await expect(loading.locator('.ts-button__spinner')).toHaveCSS('opacity','1');await shot(page,'loading-swap');
 const toggle=page.locator('.ts-theme-toggle');const tw=(await toggle.boundingBox())!.width;await toggle.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');expect((await toggle.boundingBox())!.width).toBeCloseTo(tw,1);await shot(page,'theme-swap');
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 const records=[];
 for(const ar of [false,true])for(const reduce of [false,true]){
 await page.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'});await openPreview(page,{locale:ar?'ar':'en',direction:ar?'rtl':'ltr',theme:ar?'dark':'light'},'/get-started');
 const block=page.locator('.get-started-code').first(),button=block.getByRole('button');const before=(await button.boundingBox())!.width;await button.click();await expect(button).toHaveAccessibleName(ar?'تم النسخ':'Copied');await page.waitForTimeout(250);const after=(await button.boundingBox())!.width;expect(after).toBeCloseTo(before,1);expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(await block.locator('code').textContent());records.push({ar,reduce,before,after});await shot(page,`copy-${ar?'ar':'en'}-${reduce?'reduced':'normal'}`);
 }
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/Button');const docs=page.locator('.copy-code-control').first();await expect(docs).toBeVisible();const button=docs.getByRole('button'),before=(await button.boundingBox())!.width;await button.click();await expect(button).toHaveAccessibleName('Copied');await page.waitForTimeout(250);const after=(await button.boundingBox())!.width;records.push({surface:'component docs',before,after});await shot(page,'docs-copy');await writeFile(`${evidence}/swap-widths.json`,JSON.stringify(records,null,2));expect(after).toBeCloseTo(before,1);
});

test('popup and modal entry exit lifecycle preserves dismissal and focus',async({page})=>{
 for(const [route,trigger,content] of [
 ['Dialog','.ts-dialog__trigger','[data-slot="dialog-content"]'],['Menu','[data-slot="menu-trigger"]','[role="menu"]'],['CommandPalette','button:has-text("Open search")','.ts-command-palette'],['DateRangePicker','[data-slot="date-picker-trigger"]','.ts-date-range-picker__popup']]){
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},`/components/${route}`);
 if(route==='Menu'){const initial=page.locator('[data-slot="menu-trigger"].ts-button--soft');await initial.click();await expect(initial).toHaveAttribute('aria-expanded','false');}
 const button=page.locator(trigger).first();await button.click();const popup=page.locator(content).first();await expect(popup).toBeVisible();await page.waitForTimeout(350);const transition=await popup.evaluate(el=>getComputedStyle(el).transitionProperty);expect(transition).toMatch(/transform|scale/);await shot(page,`popup-${route}`);
 await page.evaluate(()=>{(window as any).exitSeen=false;const observer=new MutationObserver(ms=>{for(const m of ms)if(m.type==='attributes'&&(m.target as Element).hasAttribute('data-ending-style'))(window as any).exitSeen=true;});observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-ending-style']});});await page.keyboard.press('Escape');await expect(popup).toBeHidden();expect(await page.evaluate(()=>(window as any).exitSeen)).toBe(true);if(route!=='Menu')await expect(button).toBeFocused();
 }
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/Tooltip');const trigger=page.getByRole('button',{name:'Add item'}).first();await trigger.hover();const tip=page.locator('[data-slot="tooltip-content"]').first();await expect(tip).toBeVisible();await shot(page,'popup-Tooltip');await page.mouse.move(0,0);await expect(tip).toBeHidden();
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/ChatLauncher');await expect(page.locator('.ts-chat-launcher').first()).toBeVisible();await shot(page,'chat-launcher-entry');
});

test('mobile sidebar opens from inline start in LTR and RTL and dismisses',async({page})=>{
 await page.setViewportSize({width:390,height:844});for(const ar of [false,true]){await openPreview(page,{locale:ar?'ar':'en',direction:ar?'rtl':'ltr',theme:ar?'dark':'light'},'/components/Sidebar');await page.locator('.ts-sidebar-menu').first().click();const sheet=page.locator('.ts-sidebar-dialog');await expect(sheet).toBeVisible();await page.waitForTimeout(350);const box=(await sheet.boundingBox())!;if(ar)expect(box.x+box.width).toBeCloseTo(390,0);else expect(box.x).toBeCloseTo(0,0);await shot(page,`sidebar-${ar?'rtl':'ltr'}`);await page.keyboard.press('Escape');await expect(sheet).toBeHidden();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);}
});

test('segmented indicator moves to keyboard selection in both directions',async({page})=>{
 await observe(page);for(const ar of [false,true])for(const reduce of [false,true]){await consumer(page,ar,reduce);const group=page.getByRole('radiogroup',{name:'View'});const grid=group.getByRole('radio',{name:'Grid'}),list=group.getByRole('radio',{name:'List'});await grid.focus();await page.keyboard.press(ar?'ArrowLeft':'ArrowRight');await expect(list).toBeChecked();await page.waitForTimeout(350);const indicator=await group.locator('[data-slot="segmented-control-indicator"]').boundingBox(),target=await list.boundingBox();expect(indicator!.x).toBeCloseTo(target!.x,0);const events=await page.evaluate(()=>(window as any).motionEvents.filter((x:any)=>x.key==='segmented-indicator'));expect(events.length).toBeGreaterThan(0);expect(JSON.stringify(events.at(-1).frames)).toContain(reduce?'opacity':'transform');await shot(page,`indicator-${ar?'rtl':'ltr'}-${reduce?'reduced':'normal'}`);}
});

test('approval and rejection draw marks once and lock the decision',async({page})=>{
 for(const decision of ['Approve','Decline']){await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/components/ApprovalCard');const card=page.locator('.ts-approval-card').first();await card.getByRole('button',{name:decision,exact:true}).click();const mark=card.locator('.ts-approval-card__outcome');await expect(mark).toHaveText(decision==='Approve'?'Approved':'Declined');expect(await mark.locator('[data-ts-stroke]').first().evaluate(el=>getComputedStyle(el).animationName)).toBe('ts-motion-draw');await expect(card.getByRole('button',{name:'Approve',exact:true})).toBeDisabled();await shot(page,`approval-${decision}`);}
});

test('Latin and Arabic metric updates roll to accurate visible values',async({page})=>{
 const records=[];for(const ar of [false,true])for(const reduce of [false,true]){await consumer(page,ar,reduce);await page.getByRole('button',{name:'Update metrics'}).click();const tile=page.locator('.ts-stat-tile');await expect(tile.locator('.ts-motion-rolling-text')).toHaveText(ar?'٢٥٬٩٧١':'$25,971');await page.waitForTimeout(900);if(reduce)await expect(tile.locator('.ts-motion-wheels')).toBeHidden();else{await expect(tile.locator('.ts-motion-wheels')).toBeVisible();const glyphs=await tile.locator('.ts-motion-wheel').evaluateAll(wheels=>wheels.map(wheel=>{const r=wheel.getBoundingClientRect();return [...wheel.querySelectorAll('span > span > span')].filter(el=>{const b=el.getBoundingClientRect();return b.y>=r.y-1&&b.y<r.bottom-1;}).map(el=>el.textContent).join('');}));records.push({ar,reduce,glyphs});expect(glyphs.join('')).toBe(ar?'٢٥٩٧١':'25971');}await shot(page,`metrics-${ar?'ar':'en'}-${reduce?'reduced':'normal'}`);}await writeFile(`${evidence}/visible-digits.json`,JSON.stringify(records,null,2));
});

test('charts reveal on entering view once and mirror their inline origin',async({page})=>{
 const records=[];for(const ar of [false,true]){await consumer(page,ar);const reveal=page.locator('#charts .ts-motion-reveal');await expect(reveal.first()).toHaveAttribute('data-ts-pending','');await page.locator('#charts').scrollIntoViewIfNeeded();await expect(reveal.first()).toHaveAttribute('data-ts-play','');await page.waitForTimeout(700);const states=await reveal.evaluateAll(els=>els.map(el=>({animation:getComputedStyle(el).animationName,origin:getComputedStyle(el).transformOrigin,width:el.getBoundingClientRect().width,scale:getComputedStyle(el).scale})));expect(states.length).toBeGreaterThan(3);expect(states.every(x=>x.scale==='none'||x.scale==='1')).toBe(true);await shot(page,`charts-${ar?'rtl':'ltr'}`);await page.evaluate(()=>window.scrollTo(0,0));await page.locator('#charts').scrollIntoViewIfNeeded();expect(await reveal.evaluateAll(els=>els.flatMap(el=>el.getAnimations()).length)).toBe(0);records.push({ar,states});}await writeFile(`${evidence}/chart-reveals.json`,JSON.stringify(records,null,2));
});

test('repeated DataTable sorting animates every reorder including reduced-motion fade',async({page})=>{
 await observe(page);const records=[];for(const reduce of [false,true]){await consumer(page,false,reduce);for(let i=0;i<3;i++){await page.getByRole('button',{name:'Reverse sort'}).click();await expect(page.locator('tbody tr').first()).toHaveText(i%2===0?'C':'A');const events=await page.evaluate(()=>{const events=(window as any).motionEvents.filter((x:any)=>['A','B','C'].includes(x.key));(window as any).motionEvents=[];return events;});expect(events.length).toBe(2);expect(JSON.stringify(events)).toContain(reduce?'opacity':'translateY');records.push({reduce,sort:i+1,events});await page.waitForTimeout(400);}await shot(page,`table-${reduce?'reduced':'normal'}`);}await writeFile(`${evidence}/repeated-sort.json`,JSON.stringify(records,null,2));
});

test('streamed ChatReply resolves new content and leaves prior blocks stable',async({page})=>{
 for(const reduce of [false,true]){await consumer(page,false,reduce);await page.getByRole('button',{name:'Stream first chunk'}).click();const reply=page.locator('.ts-chat-reply');await expect(reply).toContainText('First streamed paragraph.');expect(await reply.locator('p').first().evaluate(el=>getComputedStyle(el).animationName)).toBe(reduce?'none':'ts-motion-unblur');await page.waitForTimeout(400);await page.getByRole('button',{name:'Stream second chunk'}).click();await expect(reply.locator('p')).toHaveCount(2);await expect(reply).toContainText('Second streamed paragraph.');expect(await reply.locator('p').first().evaluate(el=>el.getAnimations().length)).toBe(0);await shot(page,`chat-resolve-${reduce?'reduced':'normal'}`);}
});
