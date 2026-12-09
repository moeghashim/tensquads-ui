await openTab('http://127.0.0.1:5192/');console.log((await snapshot(page)).tree);
console.log(await page.evaluate(async()=>{
const q=window.qa,out=[];const assert=(v,m)=>{if(!v)throw Error(m)};const frame=()=>new Promise(r=>requestAnimationFrame(r));
const wait=async(label)=>{const start=performance.now();while(!q.snapshot().some(e=>e.label===label)){if(performance.now()-start>6000)throw Error('Missing '+label+JSON.stringify(q.snapshot()));await frame();}};
async function gate(mode,ref,action,args,sentence,eventType,locale='en'){
await q.show(mode,locale);await wait(ref);const step={ref,action,...(args?{args}:{})};const denied=await q.act(step,false);assert(!denied.ok&&/needs a person/i.test(denied.error.message),'Default refusal '+mode);assert(q.events.length===0,'No side effect before approval '+mode);const yes=await q.act(step);assert(yes.ok,'Approval '+mode+JSON.stringify(yes));assert(q.seen.at(-1).confirm===sentence,'Exact sentence '+mode+JSON.stringify(q.seen.at(-1)));if(eventType)assert(q.events.some(e=>e.type===eventType),'Callback '+mode);out.push({mode,locale,denied,approved:yes,sentence:q.seen.at(-1).confirm,hostEvents:q.events});}
for(const locale of ['en','ar'])for(const decision of ['approve','reject']){const ar=locale==='ar';await gate('approval',decision==='approve'?(ar?'موافقة':'Approve'):(ar?'رفض':'Decline'),'press',undefined,ar?(decision==='approve'?'الموافقة على إصدار استرداد (‏٤٢٫٠٠ US$), المهمة T-1042':'رفض إصدار استرداد (‏٤٢٫٠٠ US$), المهمة T-1042'):(decision==='approve'?'Approve Issue refund ($42.00), Task T-1042':'Decline Issue refund ($42.00), Task T-1042'),'decision',locale);}
await gate('inspector','Delete','press',undefined,'Delete "Review order"','inspector-delete');
await gate('workflow','Actions for Order review','press',['Unpublish'],'Unpublish the workflow “Order review”.','workflow');
await gate('workflow','Actions for Order review','press',['Delete'],'Delete the workflow “Order review”.','workflow');
await gate('menu','Row actions','press',['Archive'],'Archive','menu');
await gate('split','Publish options','press',['Delete draft'],'Delete draft','split');
await gate('bulk','Apply 1','press',undefined,'Apply 1 change for "Product descriptions"','apply');
await gate('dialog','Review','press',['Delete forever'],'Delete draft');assert(q.snapshot().find(e=>e.component==='dialog').open===false,'Dialog closed state');out.push({dialogSnapshot:q.snapshot(),dialogs:[...document.querySelectorAll('[role=dialog]')].map(e=>({slot:e.getAttribute('data-slot'),label:e.getAttribute('aria-label'),hidden:e.hidden,text:e.textContent?.slice(0,180)}))});
await q.show('table');await wait('Delete selected');const no=await q.act({ref:'Delete selected',action:'press'},false);assert(!no.ok&&/needs a person/i.test(no.error.message),'Bulk table refusal');assert(q.events.length===0,'No bulk delete');const yes=await q.act({ref:'Delete selected',action:'press'});assert(yes.ok&&q.seen.at(-1).confirm==='Delete 1 products','Allowed table bulk');assert(q.events[0].type==='bulk-delete'&&q.events[0].args[0][0]==='p1','Exact bulk target');out.push({mode:'table-bulk',no,yes,events:q.events,confirm:q.seen.at(-1).confirm});
return out;
}));
console.log((await snapshot(page)).diff);
console.log('SCREENSHOT:table-bulk-confirmation.png:'+Buffer.from(await page.screenshot({fullPage:true})).toString('base64'));
await page.evaluate(()=>window.qa.show('table'));console.log((await snapshot(page)).diff);
await page.evaluate(()=>[...document.querySelectorAll('[role=gridcell]')].find(e=>e.textContent==='Leather Jacket').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})));console.log((await snapshot(page)).diff);
console.log(await page.evaluate(async()=>{const q=window.qa;const m=q.snapshot().find(e=>e.component==='menu'&&e.open);if(!m)throw Error('No row menu');const step={ref:m.ref,action:'press',args:['Delete product']};const denied=await q.act(step,false);if(denied.ok||!/needs a person/i.test(denied.error.message)||q.events.length)throw Error('Row refusal');const approved=await q.act(step);if(!approved.ok||q.seen.at(-1).confirm!=='Delete 1 product'||q.events[0]?.type!=='row-delete')throw Error('Row approval');return {denied,approved,events:q.events,confirm:q.seen.at(-1).confirm}}));
console.log((await snapshot(page)).diff);
await page.evaluate(()=>window.qa.show('table'));console.log((await snapshot(page)).diff);
await page.getByRole('gridcell',{name:/420/}).click();console.log((await snapshot(page)).diff);
console.log(await page.evaluate(async()=>{const q=window.qa,step={ref:'Price for Leather Jacket',action:'setValue',args:['199']};const denied=await q.act(step,false);if(denied.ok||!/needs a person/i.test(denied.error.message))throw Error('Currency refusal');const approved=await q.act(step);if(!approved.ok||q.seen.at(-1).confirm!=='Edit Price for Leather Jacket')throw Error('Currency approval');return {denied,approved,confirm:q.seen.at(-1).confirm}}));
console.log((await snapshot(page)).diff);
console.log('SCREENSHOT:currency-approved.png:'+Buffer.from(await page.screenshot({fullPage:true})).toString('base64'));
