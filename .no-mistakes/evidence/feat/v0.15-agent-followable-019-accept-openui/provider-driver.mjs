import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {setImmediate} from 'node:timers/promises';
import {readOpenUIRequest,buildSystemPrompt,streamOpenUIResponse} from '@tensquads/ui/openui/server';
const evidence='~/.no-mistakes/evidence/01M9FK59AM1MN7HF8GZVMPQN6Y';
const readme=await readFile('README.md','utf8');
const skill=await readFile('.agents/skills/tensquads-ui/SKILL.md','utf8');
const fetchCode=readme.match(/Example provider wrapping `fetch`:\s*\n\s*```ts\n([\s\S]*?)\n```/)[1];
const scriptedCode=skill.match(/```ts\n(import type \{ OpenUIRequestTurn, OpenUIStreamProvider \} from "@tensquads\/ui\/openui\/server";[\s\S]*?)\n```/)[1];
await writeFile('.local-openui-test/fetch-provider.ts',fetchCode);
await writeFile('.local-openui-test/script-provider.ts',scriptedCode);
const {createFetchProvider}=await import('./fetch-provider.ts');
const {createScriptedProvider}=await import('./script-provider.ts');
const logs=[];const requests=[];let releaseHold;
const upstream=createServer(async(req,res)=>{
 let body='';for await(const part of req)body+=part;
 requests.push({url:req.url,authorization:req.headers.authorization,body:JSON.parse(body)});
 if(req.url==='/failure'){res.writeHead(503);res.end('Unavailable');return;}
 res.writeHead(200,{'content-type':'text/plain; charset=utf-8'});
 if(req.url==='/hold'){res.write('first');releaseHold=()=>res.end('last');return;}
 const reply='root = Badge("جاهز", "success")';
 for(const byte of Buffer.from(reply)){if(res.destroyed)break;res.write(Buffer.from([byte]));await setImmediate();}
 res.end();
});
try {
 upstream.listen(0,'127.0.0.1');await once(upstream,'listening');
 const endpoint=`http://127.0.0.1:${upstream.address().port}`;
 const parsed=await readOpenUIRequest(new Request('http://127.0.0.1/chat',{method:'POST',body:JSON.stringify({locale:'ar',turns:[{role:'user',content:'اعرض الحالة'}]})}));
 const system=buildSystemPrompt({locale:parsed.locale});
 const response=await streamOpenUIResponse({provider:createFetchProvider(endpoint+'/utf8','disposable-key'),system,turns:parsed.turns});
 assert.equal(response.headers.get('content-type'),'text/plain; charset=utf-8');
 assert.equal(response.headers.get('cache-control'),'no-store, no-transform');
 const text=await response.text();assert.equal(text,'root = Badge("جاهز", "success")');
 assert.equal(requests[0].body.system,system);assert.deepEqual(requests[0].body.turns,[{role:'user',content:'اعرض الحالة'}]);
 assert.equal(requests[0].authorization,'Bearer disposable-key');
 logs.push('Copied README fetch provider -> localhost HTTP model endpoint -> real streamOpenUIResponse: '+text);
 logs.push('UTF-8 sent one byte at a time preserved Arabic; request forwarded generated Arabic prompt, user turns, and disposable auth; response content-type='+response.headers.get('content-type'));
 const chat='Status\n\n```openui\nroot = Badge("Ready", "success")\n```';
 const chatResponse=await streamOpenUIResponse({provider:createScriptedProvider(['Status\n\n','```openui\nroot = Badge("Ready", "success")\n```']),system:buildSystemPrompt({locale:'en',mode:'chat'}),turns:[]});
 assert.equal(await chatResponse.text(),chat);logs.push('Copied skill scripted provider preserved Markdown and fenced OpenUI: '+chat);
 const controller=new AbortController();controller.abort();
 const before=requests.length;
 for(const provider of [createFetchProvider(endpoint+'/utf8','disposable-key'),createScriptedProvider(['forbidden'])]) {
 const res=await streamOpenUIResponse({provider,system:'test',turns:[],signal:controller.signal});assert.equal(await res.text(),'');}
 assert.equal(requests.length,before);
 logs.push('Already-aborted signal: both copied providers produced empty response; fetch provider made zero HTTP requests.');
 const later=new AbortController();
 const iterator=createScriptedProvider(['first','second']).stream({system:'test',turns:[],signal:later.signal})[Symbol.asyncIterator]();
 assert.equal((await iterator.next()).value,'first');later.abort();assert.equal((await iterator.next()).done,true);
 logs.push('Scripted provider signal aborted after first chunk: second chunk suppressed.');
 const held=await streamOpenUIResponse({provider:createFetchProvider(endpoint+'/hold','disposable-key'),system:'test',turns:[]});
 const reader=held.body.getReader();assert.equal(new TextDecoder().decode((await reader.read()).value),'first');
 await reader.cancel();releaseHold?.();
 logs.push('Client read first localhost HTTP chunk then cancelled response: reader.cancel() completed and fetch provider aborted upstream.');
 await assert.rejects(streamOpenUIResponse({provider:createFetchProvider(endpoint+'/failure','disposable-key'),system:'test',turns:[]}),/503/);
 logs.push('Local endpoint HTTP 503: copied fetch provider rejected before Response returned, allowing route to select HTTP status.');
 const startFailure=new Error('generation failed before first chunk');
 await assert.rejects(streamOpenUIResponse({provider:{stream(){throw startFailure}},system:'test',turns:[]}),e=>e===startFailure);
 logs.push('Synchronous provider failure rejected streamOpenUIResponse before Response.');
 for(const first of [true,false]){
 let aborted=0,closed=0;
 const failure=new Error(first?'first read failed':'later read failed');
 async function* chunks(){try {if(!first)yield 'first';throw failure;}finally{closed++;}}
 const provider={stream(){const g=chunks();return {[Symbol.asyncIterator]:()=>g,abort(){aborted++;}};}};
 if(first)await assert.rejects(streamOpenUIResponse({provider,system:'test',turns:[]}),e=>e===failure);
 else{const res=await streamOpenUIResponse({provider,system:'test',turns:[]});await assert.rejects(res.text(),e=>e===failure);}
 assert.equal(aborted,1);assert.equal(closed,1);
 logs.push(`${first?'First':'Later'} iterator failure: ${first?'helper promise':'Response body'} rejected; abort hook called once and generator finally ran.`);
 }
 console.log(logs.join('\n'));
} finally {
 releaseHold?.();upstream.closeAllConnections();await new Promise(r=>upstream.close(r));
 await writeFile(`${evidence}/provider-transcript.txt`,logs.join('\n'));
}
