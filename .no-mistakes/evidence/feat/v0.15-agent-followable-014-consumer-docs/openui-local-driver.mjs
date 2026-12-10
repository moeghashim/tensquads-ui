import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, rm } from 'node:fs/promises';
const evidence = '~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
const readme = await readFile('README.md','utf8');
const section = readme.slice(readme.indexOf('7. **Add a streaming OpenUI route handler'));
const sample = /```ts\n([\s\S]*?)\n   ```/.exec(section)[1].replace(/^   /gm,'');
await writeFile('.phase-route.ts', sample);
const calls=[];
const text = 'Revenue summary\n\n```openui\nroot = StatTile("Revenue", "SAR 120")\n```';
const emulator = createServer(async(req,res)=>{
 let raw=''; for await (const chunk of req) raw+=chunk;
 const body=JSON.parse(raw); calls.push(body);
 res.writeHead(200,{'content-type':'text/event-stream'});
 const send = (type, fields) => res.write(`event: ${type}\ndata: ${JSON.stringify({type,...fields})}\n\n`);
 send('message_start',{message:{id:'msg_local',type:'message',role:'assistant',model:body.model,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:0}}});
 send('content_block_start',{index:0,content_block:{type:'text',text:''}});
 send('content_block_delta',{index:0,delta:{type:'text_delta',text}});
 send('content_block_stop',{index:0});
 send('message_delta',{delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:1}});
 send('message_stop',{});res.end();
});
await new Promise(resolve=>emulator.listen(0,'127.0.0.1',resolve));
process.env.ANTHROPIC_BASE_URL=`http://127.0.0.1:${emulator.address().port}`;
process.env.ANTHROPIC_API_KEY='synthetic-local-only';
let app;
try {
 const { POST }=await import('./.phase-route.ts');
 app=createServer(async(req,res)=>{
  try {
   let raw='';for await (const chunk of req) raw+=chunk;
   const response=await POST(new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:raw}));
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());
  } catch(error) {res.writeHead(500);res.end(String(error));}
 });
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 const url=`http://127.0.0.1:${app.address().port}/api/chat`;
 const post=body=>fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 const outputs=[];
 for(const locale of ['ar','en']) {
  const response=await post({locale,turns:[{role:'user',content:locale==='ar'?'اعرض الإيرادات':'Show revenue'}]});
  const output=await response.text();assert.equal(response.status,200);assert.equal(output,text);
  const call=calls.at(-1);assert.equal(call.model,'claude-haiku-5-5');assert.equal(call.max_tokens,2048);
  assert.ok(call.system.includes('You are Petra, the lead squadmate for an online store.'));
  assert.ok(call.system.indexOf('You are Petra, the lead squadmate for an online store.') < call.system.indexOf('### StatTile'));
  assert.ok(call.system.includes('Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.'));
  for(const component of ['StatTile','BarChart','ApprovalCard']) assert.ok(call.system.includes(`### ${component}`));
  outputs.push({locale,status:response.status,contentType:response.headers.get('content-type'),stream:output,model:call.model,max_tokens:call.max_tokens,system:call.system});
 }
 assert.notEqual(calls[0].system,calls[1].system);
 const before=calls.length;
 for(const [name,body,status,code] of [
  ['unsupported locale',{locale:'fr',turns:[{role:'user',content:'x'}]},400,'invalid_request'],
  ['empty turns',{turns:[]},400,'missing_user_turn'],
  ['assistant last',{turns:[{role:'assistant',content:'x'}]},400,'missing_user_turn'],
  ['oversized body',{turns:[{role:'user',content:'x'.repeat(17000)}]},413,'body_too_large'],
  ['too many turns',{turns:Array.from({length:13},()=>({role:'user',content:'x'}))},400,'too_many_turns']
 ]) {
  const response=await post(body);const error=await response.json();assert.equal(response.status,status);assert.equal(error.error,code);outputs.push({case:name,status,error});
 }
 assert.equal(calls.length,before);
 const {createAnthropicProvider}=await import('@tensquads/ui/openui/server/anthropic');
 assert.throws(()=>createAnthropicProvider('synthetic','local',{maxTokens:0}),{code:'invalid_max_tokens'});
 await writeFile(`${evidence}/openui-local-transcript.json`,JSON.stringify({scope:'README route executed over HTTP with real Anthropic SDK and localhost synthetic SSE emulator; no model quality or production validation',outputs},null,2));
 console.log('README route: en/ar streams, model/maxTokens, delivered persona/component guidance, request guards and invalid maxTokens verified against localhost.');
} finally {
 if(app) await new Promise(resolve=>app.close(resolve));
 await new Promise(resolve=>emulator.close(resolve));
 await rm('.phase-route.ts',{force:true});
}
