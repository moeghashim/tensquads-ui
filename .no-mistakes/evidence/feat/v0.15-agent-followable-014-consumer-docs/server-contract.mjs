import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
const evidence = '~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
const readBody = async req => { const chunks=[]; for await (const chunk of req) chunks.push(chunk); return Buffer.concat(chunks).toString(); };
const listen = server => new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const close = server => new Promise(resolve=>server.close(resolve));
const records=[];
const emulator=createServer(async(req,res)=>{
 const body=JSON.parse(await readBody(req)); records.push(body);
 res.writeHead(200,{'content-type':'text/event-stream'});
 const text='Here is the status.\n\n```openui\nroot = Badge("Ready", "success")\n```';
 const events=[['message_start',{type:'message_start',message:{id:'local-proof',type:'message',role:'assistant',model:body.model,content:[],usage:{input_tokens:1,output_tokens:0},stop_reason:null,stop_sequence:null}}],['content_block_start',{type:'content_block_start',index:0,content_block:{type:'text',text:''}}],['content_block_delta',{type:'content_block_delta',index:0,delta:{type:'text_delta',text}}],['content_block_stop',{type:'content_block_stop',index:0}],['message_delta',{type:'message_delta',delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:1}}],['message_stop',{type:'message_stop'}]];
 for (const [event,data] of events) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
 res.end();
});
await listen(emulator);
process.env.ANTHROPIC_BASE_URL=`http://127.0.0.1:${emulator.address().port}`;
process.env.ANTHROPIC_API_KEY='disposable-local-key';
const readme=await readFile('README.md','utf8');
const routeCode=readme.split('7. **Add a streaming OpenUI route handler')[1].split('```ts\n')[1].split('\n   ```')[0].split('\n').map(line=>line.replace(/^   /,'')).join('\n');
await writeFile('.review/documented-route.mjs',stripTypeScriptTypes(routeCode));
const {POST}=await import('./documented-route.mjs');
const host=createServer(async(req,res)=>{
 try { const response=await POST(new Request('http://localhost/api/chat',{method:'POST',body:await readBody(req),headers:{'content-type':'application/json'}})); res.writeHead(response.status,Object.fromEntries(response.headers)); res.end(await response.text()); }
 catch(error){res.writeHead(500);res.end(String(error));}
});
await listen(host);
const url=`http://127.0.0.1:${host.address().port}/api/chat`;
const transcript=[];
try {
 for (const locale of ['en','ar']) {
  const input={locale,turns:[{role:'user',content:locale==='ar'?'ما الحالة؟':'What is the status?'}]};
  const response=await fetch(url,{method:'POST',body:JSON.stringify(input)}); const output=await response.text();
  assert.equal(response.status,200); assert.match(output,/root = Badge/);
  const sent=records.at(-1); assert.equal(sent.max_tokens,2048); assert.equal(sent.model,'claude-haiku-5-5'); assert.deepEqual(sent.messages,input.turns);
  assert.match(sent.system,/You are Petra, the lead squadmate/); assert.match(sent.system,/Prefer StatTile and BarChart/); assert.match(sent.system, /### ApprovalCard/);
  if(locale==='ar') assert.match(sent.system,/اكتب الرد/); else assert.match(sent.system,/Write the reply as Markdown/);
  transcript.push({input,status:response.status,output,model:sent.model,max_tokens:sent.max_tokens,localeInstructions:locale,personaAndNamedComponentsDelivered:true});
 }
 for (const [body,status,error] of [['{',400,'invalid_json'],[JSON.stringify({locale:'fr',turns:[]}),400,'invalid_request'],[JSON.stringify({turns:[]}),400,'missing_user_turn'],[JSON.stringify({turns:[{role:'assistant',content:'Hi'}]}),400,'missing_user_turn'],[JSON.stringify({turns:[{role:'user',content:'x'.repeat(17000)}]}),413,'body_too_large']]) {
  const response=await fetch(url,{method:'POST',body}); const output=await response.json(); assert.equal(response.status,status);assert.equal(output.error,error);transcript.push({case:error,status:response.status,output});
 }
 assert.equal(records.length,2);
 const {themeInitScript}=await import('@tensquads/ui/react');
 const {chromium}=await import('@playwright/test'); const browser=await chromium.launch();
 try {
  const page=await browser.newPage({colorScheme:'light'});
  await page.setContent('<html data-theme="dark"><body>Fixed dark theme from documented setup</body></html>');
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.goto('http://127.0.0.1:'+host.address().port).catch(()=>{});
  await page.evaluate(()=>localStorage.clear());
  await page.setContent(`<html><head><script>${themeInitScript}</script></head><body>Theme initialization follows system preference</body></html>`);
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  transcript.push({fixedThemeWithScriptOmitted:'dark',systemLightWithInitScript:'light'});
 }finally{await browser.close();}
 await writeFile(evidence+'/openui-local-transcript.json',JSON.stringify(transcript,null,2));
 console.log(JSON.stringify(transcript,null,2));
}finally{await close(host);await close(emulator);}
