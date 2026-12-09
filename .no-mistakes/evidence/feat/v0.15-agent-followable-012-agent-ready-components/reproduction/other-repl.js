await openTab('http://127.0.0.1:5192/');
console.log((await snapshot(page)).tree);
const reports=await page.evaluate(async()=>{
 const w=window;const assert=(v,m)=>{if(!v)throw Error(m)};const out=[];
 for(const locale of ['en','ar']){
  w.mount({mode:'canvas',locale});
  const ref=locale==='ar'?'حذف من Support flow':'Delete from Support flow';
  await w.agent.act({steps:[{ref:'Support flow',action:'select',args:[['n1']]}]});
  w.pending=true;
  const pending=w.agent.act({steps:[{ref,action:'remove'}]});
  await new Promise(resolve=>{const check=()=>w.resolve?resolve():requestAnimationFrame(check);check();});
  const approvedSentence=w.seen.at(-1).confirm;
  w.changeSelection({nodes:['n4'],edges:[]});
  w.resolve(true);const result=await pending;w.resolve=undefined;
  assert(!w.events.some(e=>e.type==='delete'&&e.args[0].nodes.includes('n4')),'deleted unapproved replacement');
  out.push({scenario:'pending approval '+locale,approvedSentence,result,events:w.events,graph:w.graph});
  w.mount({mode:'canvas',locale});w.allow=true;
  await w.agent.act({steps:[{ref:'Support flow',action:'select',args:[[],['e1']]}]});
  const edge=await w.agent.act({steps:[{ref,action:'remove'}]});assert(edge.ok&&w.events[0].args[0].edges[0]==='e1','edge-only failed');
  out.push({scenario:'edge-only '+locale,result:edge,sentence:w.seen.at(-1).confirm,events:w.events});
 }
 w.mount({mode:'chat'});
 const chat=await w.agent.act({steps:[{ref:'Aramex',action:'press'},{ref:'Message',action:'setValue',args:['Ship express orders first']},{ref:'Send',action:'press'}]});
 assert(chat.ok&&w.seen.every(s=>!s.confirm)&&w.events.some(e=>e.type==='send'&&e.args[0]==='Ship express orders first')&&w.events.some(e=>e.type==='answer'),'ordinary chat failed');
 out.push({scenario:'ordinary reply',chat,seen:w.seen,events:w.events});
 return out;
});
console.log('RESULT_JSON:'+JSON.stringify(reports));
await page.evaluate(()=>window.mount({mode:'avatars'}));
console.log((await snapshot(page)).tree);
console.log('AVATARS:'+await page.getByRole('img').count());
console.log('SCREENSHOT_BASE64:'+Buffer.from(await page.screenshot({fullPage:true})).toString('base64'));
await closeTab(page);
