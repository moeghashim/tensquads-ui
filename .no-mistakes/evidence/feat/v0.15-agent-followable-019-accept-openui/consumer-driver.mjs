import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import http from 'node:http';
import {once} from 'node:events';
import {build,preview} from 'vite';
import {chromium,expect} from '@playwright/test';
import {buildSystemPrompt,readOpenUIRequest,streamOpenUIResponse} from '@tensquads/ui/openui/server';
const evidence='~/.no-mistakes/evidence/01M9FK59AM1MN7HF8GZVMPQN6Y';
const root=process.cwd();
const lines=[];const results=[];
const log=(s)=>{lines.push(s);console.log(s)};
const pass=(name)=>{results.push({name,result:'pass'});log('PASS '+name)};
const readme=readFileSync('README.md','utf8');
const skill=readFileSync('.agents/skills/tensquads-ui/SKILL.md','utf8');
writeFileSync('.phase-openui/fetch-provider.ts',readme.match(/Example provider wrapping `fetch`:\s*\n\s*```ts\n([\s\S]*?)\n```/)[1]);
writeFileSync('.phase-openui/scripted-provider.ts',skill.match(/```ts\n(import type \{ OpenUIRequestTurn, OpenUIStreamProvider \} from "@tensquads\/ui\/openui\/server";[\s\S]*?)\n```/)[1]);
const {createFetchProvider}=await import('./fetch-provider.ts');
const {createScriptedProvider}=await import('./scripted-provider.ts');
let requests=[];let server;let host;let browser;
const ui='root = Badge("جاهز · Ready", "success")';
const chat='Local provider reply.\n\n```openui\n'+ui+'\n```\n\nDone.';
try{
 server=http.createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  if(req.url.startsWith('/model')){
   let raw='';for await(const b of req)raw+=b;
   const input=JSON.parse(raw);requests.push(input);
   const content=input.turns[0]?.content==='chat'?chat:ui;
   res.setHeader('content-type','text/plain; charset=utf-8');
   const bytes=Buffer.from(content);const split=bytes.indexOf(Buffer.from('ج'))+1;
   res.write(bytes.subarray(0,split));setImmediate(()=>res.end(bytes.subarray(split)));
  }else if(req.url.startsWith('/reply')){
   try{
    const mode=new URL(req.url,'http://local').searchParams.get('mode')??'ui';
    const input=await readOpenUIRequest(new Request('http://local',{method:'POST',body:JSON.stringify({locale:'en',turns:[{role:'user',content:mode}]})}));
    const response=await streamOpenUIResponse({provider:createFetchProvider('http://127.0.0.1:5198/model','synthetic-key'),system:buildSystemPrompt({locale:input.locale,mode}),turns:input.turns});
    res.setHeader('Content-Type',response.headers.get('content-type'));
    for await(const chunk of response.body)res.write(chunk);res.end();
   }catch(e){res.statusCode=502;res.end(e.message)}
  }else{res.statusCode=404;res.end()}
 });
 server.listen(5198,'127.0.0.1');await once(server,'listening');
 await build({configFile:false,root:root+'/.phase-openui',logLevel:'warn',build:{outDir:'dist',emptyOutDir:true},esbuild:{jsx:'automatic'}});
 host=await preview({configFile:false,root:root+'/.phase-openui',preview:{host:'127.0.0.1',port:5197,strictPort:true},logLevel:'warn'});
 browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1100,height:1000}});
 page.on('pageerror',e=>log('BROWSER '+e.message));
 await page.goto('http://127.0.0.1:5197');
 const region=page.getByRole('region',{name:'Rendered reply',exact:true});
 const errors=page.getByRole('status',{name:'Errors'});
 async function render(s){await page.getByRole('textbox',{name:'Program'}).fill(s);await page.getByRole('button',{name:'Render',exact:true}).click()}
 await expect(region.getByText('Ready',{exact:true})).toBeVisible();await expect(region.getByText('Ready',{exact:true})).toHaveClass(/ts-badge--default/);await expect(errors).toHaveText('[]');
 await render('root = StageTrack([{id: "idea", label: "Idea"}], "idea")');
 await expect(region.getByRole('listitem',{name:'Idea, current'})).toHaveAttribute('aria-current','step');
 await render('root = StageTrack([{id: "idea", label: "Idea"}], "idea", null, "Petra · Planning")');
 await expect(region.getByText('Petra · Planning')).toBeVisible();await expect(region.getByRole('heading')).toHaveCount(0);
 await render('root = ApprovalCard("approval_42", "refund", "Refund order 1042", "sha256:42", null, null, {refund: "Refund"}, "en", null, null, 42000000)');
 await expect(region.getByText('$42.00',{exact:true})).toBeVisible();
 await page.screenshot({path:evidence+'/positional-approval.png',fullPage:true});
 const map='[{id: "cafe", number: 1, name: "Corner Cafe", position: {x: 30, y: 40}, details: {badge: "Nearby"}}], {position: {x: 50, y: 50}, label: "Your spot"}';
 await render('root = CompetitorMap('+map+')');
 await expect(region.getByRole('button',{name:'1, Corner Cafe'})).toHaveAttribute('aria-pressed','true');
 await expect(region.locator('circle.ts-competitor-map__radius')).toHaveCount(1);await expect(region.getByText('Nearby')).toBeVisible();
 await page.screenshot({path:evidence+'/map-defaults.png',fullPage:true});
 await render('root = CompetitorMap('+map+', null, null, "District")');
 await expect(region.getByRole('region',{name:'District',exact:true})).toBeVisible();
 await expect(region.getByRole('button',{name:'1, Corner Cafe'})).toHaveAttribute('aria-pressed','false');
 await expect(region.locator('circle.ts-competitor-map__radius')).toHaveCount(0);await expect(region.getByText('Nearby')).toHaveCount(0);
 await page.screenshot({path:evidence+'/map-explicit-null.png',fullPage:true});
 log('Rendered StageTrack with omitted title, null title before ownerTag; ApprovalCard amount $42.00 in argument 11; map defaults select cafe and show ring, explicit null removes both. Badge null initially rendered Ready.');
 pass('Documented positional calls, optional defaults and nullable map arguments');
 await render('root = ApprovalCard("approval_42", "refund", "Refund order 1042", "sha256:42", null, null, 42000000, "en", null, null, {refund: "Refund"})');
 await expect(errors).toContainText('actionLabels');await expect(errors).toContainText('type-mismatch');log('Wrong-slot callback: '+await errors.textContent());
 await render('root = StageTrack(null, "idea")');await expect(errors).toContainText('null-required');await expect(errors).toContainText('/stages');log('Required-null callback: '+await errors.textContent());
 await page.screenshot({path:evidence+'/required-null-error.png',fullPage:true});
 pass('Invalid positional slot and required null report validation errors');
 await render('root = Badge("Recovered", "success")');await expect(region.getByText('Recovered',{exact:true})).toBeVisible();await expect(errors).toHaveText('[]');
 await page.getByRole('combobox',{name:'Reply format'}).selectOption('chat');
 await render('Chat status.\n\n```openui\nroot = StageTrack(null, "idea")\n```');await expect(errors).not.toHaveText('[]');
 await render('Recovered chat.\n\n```openui\nroot = Badge("Ready", "success")\n```');await expect(region.getByText('Ready',{exact:true})).toBeVisible();await expect(errors).toHaveText('[]');
 log('onError callback history: '+await page.getByLabel('Callback history').textContent());
 await page.screenshot({path:evidence+'/chat-error-recovered.png',fullPage:true});
 pass('TensquadsRenderer and ChatReply onError report errors and clear with []');
 await page.getByRole('button',{name:'Stream local provider'}).click();
 await expect(region.getByText('جاهز · Ready',{exact:true})).toBeVisible();await expect(region.getByText('Done.',{exact:true})).toBeVisible();
 await page.screenshot({path:evidence+'/streamed-chat.png',fullPage:true});
 await page.getByRole('combobox',{name:'Reply format'}).selectOption('ui');await page.getByRole('button',{name:'Stream local provider'}).click();
 await expect(region.getByText('جاهز · Ready',{exact:true})).toBeVisible();await expect(errors).toHaveText('[]');
 assert.equal(requests.length,2);assert.equal(requests[0].turns[0].content,'chat');assert.equal(requests[1].turns[0].content,'ui');assert.ok(requests.every(x=>typeof x.system==='string'&&x.system.length>100));
 log('HTTP fetch provider: chat and UI replies rendered; UTF-8 Arabic codepoint split across HTTP writes preserved. Forwarded turns: '+JSON.stringify(requests.map(x=>x.turns)));
 const before=requests.length;const aborted=new AbortController();aborted.abort();
 assert.equal(await (await streamOpenUIResponse({provider:createFetchProvider('http://127.0.0.1:5198/model','synthetic-key'),system:'prompt',turns:[],signal:aborted.signal})).text(),'');
 assert.equal(requests.length,before);
 assert.equal(await (await streamOpenUIResponse({provider:createScriptedProvider(['first','second']),system:'prompt',turns:[],signal:aborted.signal})).text(),'');
 const later=new AbortController();const iterator=createScriptedProvider(['first','second']).stream({system:'prompt',turns:[],signal:later.signal})[Symbol.asyncIterator]();assert.equal((await iterator.next()).value,'first');later.abort();assert.equal((await iterator.next()).done,true);
 log('Documented providers: pre-aborted fetch issued zero HTTP requests; pre-aborted scripted yielded nothing; scripted signal abort after first chunk stopped second chunk.');
 const gate=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}};
 const wait=gate();let aborts=0,returns=0;const signal=new AbortController();let reads=0;
 const provider={stream:()=>({abort(){aborts++;wait.resolve()},[Symbol.asyncIterator](){return {async next(){if(reads++===0)return {value:'first',done:false};await wait.promise;return {done:true}},async return(){returns++;wait.resolve();return {done:true}}}}})};
 const response=await streamOpenUIResponse({provider,system:'prompt',turns:[],signal:signal.signal});signal.abort();assert.equal(aborts,1);assert.equal(returns,0);assert.equal(await response.text(),'first');
 log('Signal-abort lifecycle: abort=1, iterator.return=0; response contained first chunk.');
 const wait2=gate();aborts=0;returns=0;reads=0;
 const cancelProvider={stream:()=>({abort(){aborts++;wait2.resolve()},[Symbol.asyncIterator](){return {async next(){if(reads++===0)return {value:'first',done:false};await wait2.promise;return {done:true}},async return(){returns++;wait2.resolve();return {done:true}}}}})};
 const cancelled=await streamOpenUIResponse({provider:cancelProvider,system:'prompt',turns:[]});const reader=cancelled.body.getReader();assert.equal(new TextDecoder().decode((await reader.read()).value),'first');await reader.cancel();assert.equal(aborts,1);assert.equal(returns,1);
 log('Response-cancel lifecycle: abort=1, iterator.return=1 after first chunk.');
 pass('Documented providers stream UTF-8 UI/chat and honor pre-abort, signal abort and response cancellation');
 for(const stage of ['stream','first','later']){
  let a=0,r=0,n=0;const failure=new Error(stage+' provider failure');
  const p={stream(){if(stage==='stream')throw failure;return {abort(){a++},[Symbol.asyncIterator](){return {async next(){if(stage==='later'&&n++===0)return {value:'first',done:false};throw failure},async return(){r++;return {done:true}}}}}}};
  if(stage==='later'){const res=await streamOpenUIResponse({provider:p,system:'prompt',turns:[]});await assert.rejects(res.text(),e=>e===failure)}else await assert.rejects(streamOpenUIResponse({provider:p,system:'prompt',turns:[]}),e=>e===failure);
  if(stage!=='stream'){assert.equal(a,1);assert.equal(r,1)}
  log(`${stage} failure: ${stage==='later'?'Response body rejects':'helper promise rejects'}; abort=${a}, iterator.return=${r}`);
 }
 pass('Provider creation and first-read failures reject; later read errors fail body and close provider');
}catch(e){log('FAIL '+e.stack);results.push({name:'Focused consumer execution',result:'fail',error:e.message});process.exitCode=1}
finally{
 if(browser)await browser.close();
 if(host)await new Promise(r=>host.httpServer.close(r));
 if(server){server.closeAllConnections();await new Promise(r=>server.close(r))}
 writeFileSync(evidence+'/openui-consumer-transcript.txt',lines.join('\n')+'\n');
 writeFileSync(evidence+'/scenario-results.json',JSON.stringify(results,null,2));
}
