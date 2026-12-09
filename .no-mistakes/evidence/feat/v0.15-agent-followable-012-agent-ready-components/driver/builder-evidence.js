await openTab('http://127.0.0.1:5189/nodes?locale=en&theme=light');
await page.setViewportSize({width:1280,height:560});
console.log((await snapshot(page,{interactive:true})).tree);
try{
const palette=page.locator('#builder-palette .ts-palette');
const last=palette.getByRole('button').last();
await last.scrollIntoViewIfNeeded();
console.log((await snapshot(page,{interactive:true})).diff);
const boundary=await page.evaluate(()=>{const p=document.querySelector('#builder-palette .ts-palette');const c=document.querySelector('[data-slot="workflow-canvas"]');const pb=p.getBoundingClientRect(),cb=c.getBoundingClientRect();return {scrollable:p.scrollHeight>p.clientHeight,palette:{top:pb.top,bottom:pb.bottom},canvas:{top:cb.top,bottom:cb.bottom},lastKind:p.querySelector('button:last-of-type')?.textContent}});
if(!boundary.scrollable||boundary.palette.top<boundary.canvas.top||boundary.palette.bottom>boundary.canvas.bottom)throw Error('Palette exceeds canvas');
console.log('IMAGE|builder-short-viewport.png|'+(await page.screenshot()).toString('base64'));
const before=await page.locator('.builder-stage [data-node-id]').count();
await last.click();
console.log((await snapshot(page,{interactive:true})).diff);
const after=await page.locator('.builder-stage [data-node-id]').count();
if(after!==before+1)throw Error('Last palette control did not insert step: '+before+' -> '+after);
console.log('RESULT|'+JSON.stringify({group:'builder-short-viewport',result:'pass',evidence:{boundary,before,after}}));
console.log('IMAGE|builder-inserted.png|'+(await page.screenshot()).toString('base64'));
}finally{await closeTab(page)}
await openTab('http://127.0.0.1:5188');
console.log((await snapshot(page)).tree);
try{await page.evaluate(()=>live.render('approval','ar'));console.log((await snapshot(page)).diff);console.log('IMAGE|approval-ar.png|'+(await page.screenshot()).toString('base64'));}finally{await closeTab(page)}
