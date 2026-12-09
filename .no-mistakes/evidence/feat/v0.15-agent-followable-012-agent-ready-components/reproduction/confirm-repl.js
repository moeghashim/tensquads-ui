await openTab('http://127.0.0.1:5192/');
console.log((await snapshot(page)).tree);
const reports=[];
const cases=[...['en','ar'].flatMap(locale=>['approve','reject'].map(decision=>({mode:'approval',locale,ref:locale==='ar'?(decision==='approve'?'موافقة':'رفض'):(decision==='approve'?'Approve':'Decline'),action:'press',effect:'decision',contains:['T-1042',locale==='ar'?'٤٢٫٠٠':'$42.00']}))),{mode:'inspector',ref:'Delete',effect:'inspector-delete',contains:['Review order']},{mode:'workflow',ref:'Actions for Order review',args:['Unpublish'],effect:'workflow',contains:['Order review']},{mode:'workflow',ref:'Actions for Order review',args:['Delete'],effect:'workflow',contains:['Order review']},{mode:'menu',ref:'Row actions',args:['Archive'],effect:'tensquads:menu-action',contains:['Archive']},{mode:'dialog',ref:'Review',args:['Delete forever'],contains:['Delete draft']},{mode:'split',ref:'Publish options',args:['Delete draft'],effect:'split',contains:['Delete draft']},{mode:'bulk',ref:'Apply 1',effect:'apply',contains:['Product descriptions']},{mode:'table',ref:'Delete selected',effect:'bulk-delete',contains:['Delete 1 products']},{mode:'table',row:true,effect:'row-delete',args:['Delete product'],contains:['Delete 1 product']},{mode:'table',money:true,ref:'Price for Leather Jacket',action:'setValue',args:['199'],contains:['Price for Leather Jacket']}];
for(const c of cases){
 await page.evaluate(c=>window.mount(c),c);
 if(c.row){await page.getByRole('gridcell',{name:'Leather Jacket',exact:true}).focus();await page.keyboard.press('Shift+F10');await page.getByRole('menuitem',{name:'Delete product',exact:true}).waitFor();}
 if(c.money)await page.getByRole('gridcell',{name:/420/}).click();
 if(c.mode==='dialog'||c.mode==='menu')await page.getByRole('button',{name:c.ref,exact:true}).waitFor();
 console.log((await snapshot(page)).tree);
 const r=await page.evaluate(async c=>{
  const w=window;const assert=(v,m)=>{if(!v)throw Error(m)};
  const ref=c.row?w.agent.snapshot().find(e=>e.component==='menu'&&e.open)?.ref:c.ref;
  const step={ref,action:c.action||'press',...(c.args?{args:c.args}:{})};
  const refused=await w.defaultAgent.act({steps:[step]});
  assert(!refused.ok&&/needs a person/i.test(refused.error?.message),'default guard failed: '+JSON.stringify(refused));
  assert(w.events.length===0,'refused action changed host');
  w.allow=true;
  const approved=await w.agent.act({steps:[step]});
  assert(approved.ok,'allowed action failed: '+JSON.stringify(approved));
  const sentence=w.seen.at(-1)?.confirm;for(const text of c.contains)assert(sentence?.includes(text),'missing sentence target: '+sentence);
  if(c.effect)assert(w.events.some(e=>e.type===c.effect),'effect missing '+c.effect);
  return {case:c,refused,approved,sentence,events:w.events,value:c.money?document.querySelector('input[aria-label="Price for Leather Jacket"]')?.value:undefined};
 },c);
 if(c.money){await page.getByRole('textbox',{name:c.ref}).press('Enter');r.commit=await page.evaluate(()=>window.events);if(!r.commit.some(e=>e.type==='commit'&&e.args[0]==='p1'&&e.args[1]==='price'&&e.args[2]==='199'))throw Error('currency did not commit 199 '+JSON.stringify(r.commit));}
 reports.push(r);
 console.log((await snapshot(page)).diff);
}
await page.evaluate(()=>window.mount({mode:'approval',locale:'ar'}));
console.log((await snapshot(page)).tree);
console.log('SCREENSHOT_BASE64:'+Buffer.from(await page.screenshot({fullPage:true})).toString('base64'));
console.log('RESULT_JSON:'+JSON.stringify(reports));
await closeTab(page);
