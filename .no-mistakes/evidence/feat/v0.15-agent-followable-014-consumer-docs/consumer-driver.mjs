import { execFileSync, spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const root=process.cwd(), evidence='~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
const dir=await mkdtemp(root+'/.qa-next-');
const children=[]; let emulator;
const records=[];
const {chromium}=await import('@playwright/test');
const run=(bin,args,cwd=dir)=>execFileSync(bin,args,{cwd,env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'},stdio:'inherit'});
const note=(message)=>{records.push(message);console.log(message)};
try {
 await cp(root+'/fixtures/consumer-next',dir,{recursive:true});
 const readme=await readFile(root+'/README.md','utf8');
 const section=readme.split('### Next.js App Router')[1].split('## Squadmate')[0];
 const snippets=[...section.matchAll(/\x60\x60\x60(?:tsx|ts|css)\n([\s\S]*?)\x60\x60\x60/g)].map(m=>m[1].replace(/^   /gm,''));
 assert.equal(snippets.length,3);
 await writeFile(dir+'/app/globals.css',snippets[0]);
 await writeFile(dir+'/app/layout.tsx',snippets[1]);
 await writeFile(dir+'/app/api/chat/route.ts',snippets[2]);
 const pkg=JSON.parse(await readFile(dir+'/package.json','utf8'));
 pkg.dependencies['@anthropic-ai/sdk']='1.10.0';
 await writeFile(dir+'/package.json',JSON.stringify(pkg));
 await mkdir(dir+'/app/dashboard',{recursive:true});
 await cp(root+'/templates/dashboard/Dashboard.tsx',dir+'/app/dashboard/Dashboard.tsx');
 await cp(root+'/templates/dashboard/dashboard.css',dir+'/app/dashboard/dashboard.css');
 await cp(root+'/templates/onboarding',dir+'/app/onboarding',{recursive:true,filter:p=>!/\.test\.tsx?$/.test(p)});
 const packed=JSON.parse(execFileSync('npm',['pack','--json','--pack-destination',dir],{cwd:root,encoding:'utf8'}))[0].filename;
 run('npm',['install','--no-audit','--no-fund']);
 run('npm',['install','--ignore-scripts','--no-audit','--no-fund',dir+'/'+packed]);
 run(dir+'/node_modules/.bin/tensquads-ui',['copy-portraits','public/squadmates/portraits']);
 assert.equal((await readdir(dir+'/public/squadmates/portraits')).filter(n=>n.endsWith('.webp')).length,52);
 run(dir+'/node_modules/.bin/next',['build']);
 note('Node '+process.version+': README CSS, server layout, and route compiled in Next.js 16.5.1; copied 52 portraits and onboarding/dashboard templates.');
 const requests=[];
 emulator=createServer(async(req,res)=>{
  let raw='';for await(const chunk of req)raw+=chunk;
  const body=JSON.parse(raw);requests.push(body);
  const text=body.messages.at(-1).content.includes('مرحبا')?'مرحبا\n\n```openui\nroot = Badge("جاهز", "success")\n```':'Ready\n\n```openui\nroot = Badge("Ready", "success")\n```';
  res.writeHead(200,{'content-type':'text/event-stream'});
  const event=(type,data)=>res.write('event: '+type+'\ndata: '+JSON.stringify({type,...data})+'\n\n');
  event('message_start',{message:{id:'msg_local',type:'message',role:'assistant',model:body.model,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:1}}});
  event('content_block_start',{index:0,content_block:{type:'text',text:''}});
  event('content_block_delta',{index:0,delta:{type:'text_delta',text}});
  event('content_block_stop',{index:0});
  event('message_delta',{delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:20}});
  event('message_stop',{});res.end();
 });
 emulator.listen(0,'127.0.0.1');await once(emulator,'listening');
 const env={...process.env,NEXT_TELEMETRY_DISABLED:'1',ANTHROPIC_API_KEY:'synthetic-local-key',ANTHROPIC_BASE_URL:'http://127.0.0.1:'+emulator.address().port};
 const server=spawn(dir+'/node_modules/.bin/next',['start','-H','127.0.0.1','-p','5195'],{cwd:dir,env,stdio:['ignore','pipe','pipe']}); children.push(server);
 server.stdout.on('data',d=>process.stdout.write(d));server.stderr.on('data',d=>process.stderr.write(d));
 let response;
 const deadline=Date.now()+30000;
 while(Date.now()<deadline){try{response=await fetch('http://127.0.0.1:5195');if(response.ok)break}catch{} if(server.exitCode!==null)throw Error('Next exited '+server.exitCode);await new Promise(r=>setTimeout(r,100))}
 assert(response?.ok);const html=await response.text();await writeFile(evidence+'/next-consumer.html',html);
 assert(html.includes('lang="en"'));assert(html.includes('dir="ltr"'));
 const portrait=html.match(/src="(\/squadmates\/portraits\/[^"]+\.webp)"/)?.[1];assert(portrait);
 assert((await fetch('http://127.0.0.1:5195'+portrait)).ok);
 assert(html.includes('data-onboarding-stage="menu"'));
 note('Production SSR returned the copied Dashboard and onboarding menu; provider portrait URL served HTTP 200.');
 for(const locale of ['en','ar']){
  const content=locale==='ar'?'مرحبا':'Hello';
  const reply=await fetch('http://127.0.0.1:5195/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({locale,turns:[{role:'user',content}]})});
  const text=await reply.text();assert.equal(reply.status,200);assert(text.includes('root = Badge('));assert(text.includes(locale==='ar'?'جاهز':'Ready'));
  const sent=requests.at(-1);assert.equal(sent.model,'claude-haiku-5-5');assert.equal(sent.max_tokens,2048);assert.equal(sent.messages.at(-1).content,content);
  assert(sent.system.includes('You are Petra, the lead squadmate for an online store.'));assert(sent.system.includes('Prefer StatTile and BarChart'));assert(sent.system.includes('ApprovalCard'));assert(sent.system.includes('### ScatterPlot'));
  await writeFile(evidence+'/openui-'+locale+'.txt',text);
  await writeFile(evidence+'/provider-request-'+locale+'.json',JSON.stringify(sent,null,2));
  note(locale+': documented route returned HTTP 200 with streamed '+text.replace(/\n/g,' | ')+'. Real SDK sent model, max_tokens=2048, persona and named-component guidance to localhost.');
 }
 const count=requests.length;
 for(const [body,status,code] of [
  [{locale:'fr',turns:[]},400,'invalid_request'],
  [{locale:'en',turns:[]},400,'missing_user_turn'],
  [{turns:[{role:'assistant',content:'answer'}]},400,'missing_user_turn'],
  [{turns:Array.from({length:13},()=>({role:'user',content:'x'}))},400,'too_many_turns'],
  [{turns:[{role:'user',content:'x'.repeat(17000)}]},413,'body_too_large']
 ]){
  const res=await fetch('http://127.0.0.1:5195/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  assert.equal(res.status,status);assert.equal((await res.json()).error,code);note('Guard: HTTP '+status+' '+code+'; no provider request.');
 }
 assert.equal(requests.length,count);
 // The fixed-theme variant follows the explicit README instruction to omit initialization.
 const browser=await chromium.launch({headless:true});
 try {
  const context=await browser.newContext({colorScheme:'light'});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:5195');
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');
  await page.evaluate(()=>localStorage.setItem('tensquads.theme','dark'));
  await page.reload();
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await page.screenshot({path:evidence+'/next-consumer-dark.png',fullPage:true});
  note('Browser: default README layout follows light OS, then restores stored dark preference.');
  await context.close();
 } finally {await browser.close()}
 server.kill('SIGTERM');await once(server,'exit');
 const fixed=snippets[1].replace('import { themeInitScript } from "@tensquads/ui/react";','').replace('<html lang="en" dir="ltr" suppressHydrationWarning>','<html lang="en" dir="ltr" data-theme="dark">').replace(/\s*<head>[\s\S]*?<\/head>/,'');
 await writeFile(dir+'/app/layout.tsx',fixed);
 run(dir+'/node_modules/.bin/next',['build']);
 const fixedServer=spawn(dir+'/node_modules/.bin/next',['start','-H','127.0.0.1','-p','5195'],{cwd:dir,env,stdio:['ignore','pipe','pipe']});children.push(fixedServer);
 fixedServer.stdout.on('data',d=>process.stdout.write(d));fixedServer.stderr.on('data',d=>process.stderr.write(d));
 const fixedBrowser=await chromium.launch({headless:true});
 try {
  const context=await fixedBrowser.newContext({colorScheme:'light'});
  const page=await context.newPage();
  const end=Date.now()+30000;
  while(Date.now()<end){try{if((await fetch('http://127.0.0.1:5195')).ok)break}catch{} await new Promise(r=>setTimeout(r,100))}
  await page.goto('http://127.0.0.1:5195');
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await page.evaluate(()=>localStorage.setItem('tensquads.theme','light'));await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  note('Fixed-theme README variant: dark survives light OS and conflicting stored light preference, with themeInitScript omitted.');
  await context.close();
 } finally {await fixedBrowser.close()}
 note('All consumer checks completed against local production Next.js and the real SDK with synthetic localhost inputs.');
 await writeFile(evidence+'/consumer-result.txt',records.join('\n'));
} finally {
 for(const child of children)if(child.exitCode===null){child.kill('SIGTERM');await once(child,'exit')}
 if(emulator){emulator.closeAllConnections();await new Promise(r=>emulator.close(r))}
 await rm(dir,{recursive:true,force:true});
}
