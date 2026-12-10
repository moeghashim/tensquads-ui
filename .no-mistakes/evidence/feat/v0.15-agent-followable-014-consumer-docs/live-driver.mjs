import assert from 'node:assert/strict';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { stripTypeScriptTypes } from 'node:module';
const evidence='~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
const readme=await readFile('README.md','utf8');
const route=readme.split('7. **Add a streaming OpenUI route handler')[1].split('```ts\n')[1].split('\n   ```')[0].replace(/^   /gm,'');
await writeFile('.test-doc-route.mjs',stripTypeScriptTypes(route));
const parse=(s)=>{let section='';return s.split('\n').flatMap(l=>{if(l.startsWith('## '))section=l.slice(3);const m=/^- \[([^\]]+)\]\(([^)]+)\):/.exec(l);return m?[{section,title:m[1],url:m[2]}]:[]})};
const indexResponse=await fetch('http://127.0.0.1:5194/llms.txt');assert.equal(indexResponse.status,200);
const index=await indexResponse.text();await writeFile(`${evidence}/live-llms.txt`,index);
const repo=parse(await readFile('llms.txt','utf8')),live=parse(index);
assert.deepEqual(live.map(({section,title})=>[section,title]),repo.map(({section,title})=>[section,title]));
assert.deepEqual(live.map(e=>e.url),repo.map(e=>e.url.startsWith('https:')?e.url:`https://github.com/moeghashim/tensquads-ui/blob/main/${e.url}`));
for(const title of ['Agent skill','Icon','Data display','TensquadsRenderer','Fonts'])assert(live.some(e=>e.title===title),title);
await writeFile(`${evidence}/index-result.json`,JSON.stringify({status:200,entries:live.length,orderedInventoryMatchesRepository:true,entriesInOrder:live.map(({section,title})=>({section,title}))},null,2));
const received=[];
const emulator=createServer(async(req,res)=>{
 let body='';for await(const chunk of req)body+=chunk;
 const data=JSON.parse(body);received.push(data);
 res.writeHead(200,{'content-type':'text/event-stream'});
 const send=(type,data)=>res.write(`event: ${type}\ndata: ${JSON.stringify({type,...data})}\n\n`);
 send('message_start',{message:{id:'msg_local',type:'message',role:'assistant',model:data.model,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:0}}});
 send('content_block_start',{index:0,content_block:{type:'text',text:''}});
 send('content_block_delta',{index:0,delta:{type:'text_delta',text:'root = Badge("Local SDK stream", "success")\n'}});
 send('content_block_stop',{index:0});send('message_delta',{delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:10}});send('message_stop',{});res.end();
});
await new Promise(resolve=>emulator.listen(0,'127.0.0.1',resolve));
process.env.ANTHROPIC_BASE_URL=`http://127.0.0.1:${emulator.address().port}`;
process.env.ANTHROPIC_API_KEY='synthetic-local-only';
let host;
try{
 const {POST}=await import('./.test-doc-route.mjs');
 host=createServer(async(req,res)=>{try{let body='';for await(const c of req)body+=c;const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json'},body}));res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text())}catch(e){res.writeHead(500);res.end(String(e))}});
 await new Promise(resolve=>host.listen(0,'127.0.0.1',resolve));const url=`http://127.0.0.1:${host.address().port}/api/chat`;
 const results=[];
 for(const locale of ['en','ar']){
 const response=await fetch(url,{method:'POST',body:JSON.stringify({locale,turns:[{role:'user',content:locale==='ar'?'ما حالة المتجر؟':'Show shop status'}]})});const body=await response.text();assert.equal(response.status,200);assert.equal(body,'root = Badge("Local SDK stream", "success")\n');
 const outbound=received.at(-1);assert.equal(outbound.model,'claude-haiku-5-5');assert.equal(outbound.max_tokens,2048);assert(outbound.system.includes('You are Petra, the lead squadmate for an online store.'));assert(outbound.system.includes('Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.'));
 const {buildSystemPrompt}=await import('@tensquads/ui/openui/server');assert.equal(outbound.system,buildSystemPrompt({locale,mode:'chat',persona:'You are Petra, the lead squadmate for an online store.',extra:'Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.'}));
 results.push({locale,status:response.status,body,outbound});
 }
 for(const [label,input,status,code] of [
 ['empty turns',{locale:'en',turns:[]},400,'missing_user_turn'],
 ['invalid locale',{locale:'fr',turns:[{role:'user',content:'Hi'}]},400,'invalid_request'],
 ['assistant final',{locale:'en',turns:[{role:'assistant',content:'Hi'}]},400,'missing_user_turn'],
 ['oversized body',{turns:[{role:'user',content:'x'.repeat(17000)}]},413,'body_too_large']]){
 const response=await fetch(url,{method:'POST',body:JSON.stringify(input)});const body=await response.json();assert.equal(response.status,status);assert.equal(body.error,code);results.push({label,status,body});
 }
 assert.equal(received.length,2,'Invalid requests must not reach SDK');
 const {createAnthropicProvider}=await import('@tensquads/ui/openui/server/anthropic');assert.throws(()=>createAnthropicProvider('synthetic',undefined,{maxTokens:0}),e=>e.code==='invalid_max_tokens');
 await writeFile(`${evidence}/readme-route-local-sdk.json`,JSON.stringify({surface:'README route executed via HTTP with real SDK against localhost SSE emulator; synthetic credentials only; no model inference',results,invalidRequestsForwarded:0,invalidMaxTokensRejected:true},null,2));
 console.log('Live index matches repository inventory and order. README route: en/ar stream, model/maxTokens/persona/extra, 4 request guards and invalid maxTokens verified with real SDK + localhost emulator.');
}finally{if(host)await new Promise(r=>host.close(r));await new Promise(r=>emulator.close(r));}
for(const name of ['smoke-get-started-en-light-1440.png','smoke-get-started-ar-dark-390.png'])await copyFile(`test-results/screenshots/${name}`,`${evidence}/${name}`);
