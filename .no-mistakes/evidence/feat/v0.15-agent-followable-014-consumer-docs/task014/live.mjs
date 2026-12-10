import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
const root=process.cwd(), evidence='~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065/task014';
const transcript=[]; const log=o=>{transcript.push(o);console.log(JSON.stringify(o));};
const children=[]; let browser; let calls=[];
const emulator=createServer(async(req,res)=>{
 let body=''; for await(const part of req)body+=part;
 calls.push(JSON.parse(body));
 res.writeHead(200,{'content-type':'text/event-stream'});
 const events=[
 ['message_start',{type:'message_start',message:{id:'msg_local',type:'message',role:'assistant',content:[],model:'claude-haiku-5-5',stop_reason:null,stop_sequence:null,usage:{input_tokens:10,output_tokens:0}}}],
 ['content_block_start',{type:'content_block_start',index:0,content_block:{type:'text',text:''}}],
 ['content_block_delta',{type:'content_block_delta',index:0,delta:{type:'text_delta',text:'جاهز\n```openui\nroot = Badge("جاهز", "success")\n```'}}],
 ['content_block_stop',{type:'content_block_stop',index:0}],
 ['message_delta',{type:'message_delta',delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:10}}],
 ['message_stop',{type:'message_stop'}]];
 for(const [event,data] of events)res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); res.end();
});
const start=(cmd,args,options)=>{const child=spawn(cmd,args,{...options,stdio:['ignore','pipe','pipe']}); children.push(child); child.stdout.on('data',()=>{});child.stderr.on('data',()=>{});return child;};
const wait=async(url,child)=>{for(let i=0;i<150;i++){if(child.exitCode!==null)throw Error('Server exited '+child.exitCode);try{if((await fetch(url)).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error('Server unavailable '+url);};
try {
 emulator.listen(0,'127.0.0.1');await once(emulator,'listening');
 const emuPort=emulator.address().port;
 const next=start(root+'/.validation/tools/node_modules/node/bin/node',['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','5195'],{cwd:root+'/.validation/consumer',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',ANTHROPIC_API_KEY:'synthetic-local-key',ANTHROPIC_BASE_URL:`http://127.0.0.1:${emuPort}`}});
 const preview=start(root+'/.validation/bin/pnpm',['--filter','@tensquads/preview','run','preview'],{cwd:root,env:{...process.env,PATH:root+'/.validation/bin:'+process.env.PATH,PREVIEW_PORT:'5194'}});
 await Promise.all([wait('http://127.0.0.1:5195',next),wait('http://127.0.0.1:5194',preview)]);
 browser=await chromium.launch(); const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'light'});
 await page.goto('http://127.0.0.1:5195');await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 await page.evaluate(()=>localStorage.setItem('tensquads.theme','light'));await page.reload();
 assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 assert.ok(await page.getByText('نظرة عامة على المتجر',{exact:true}).count());
 const portrait=await page.locator('img[src^="/squadmates/portraits/"]').first().getAttribute('src');assert.ok((await fetch('http://127.0.0.1:5195'+portrait)).ok);
 const photos=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.src.includes('/_next/static/media/')).map(i=>({url:i.src,loaded:i.complete&&i.naturalWidth>0})));
 assert.ok(photos.length>0);assert.ok(photos.every(p=>p.loaded));
 await page.screenshot({path:evidence+'/next-consumer-rtl-dark.png',fullPage:true});
 log({scenario:'Node20 Next consumer',node:'20.20.2',theme:'dark despite light system and stored light',direction:'rtl',portraitStatus:200,copiedTemplatePhotos:photos.length,allPhotosLoaded:true});
 const post=body=>fetch('http://127.0.0.1:5195/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 const response=await post({locale:'ar',turns:[{role:'user',content:'ما حالة المبيعات؟'}]});const text=await response.text();assert.equal(response.status,200);assert.ok(text.includes('root = Badge'));
 assert.equal(calls.length,1);assert.equal(calls[0].model,'claude-haiku-5-5');assert.equal(calls[0].max_tokens,2048);assert.ok(calls[0].system.includes('You are Petra'));assert.ok(calls[0].system.includes('Prefer StatTile and BarChart'));assert.match(calls[0].system.slice(0,500),/[\u0600-\u06ff]{3,}/);assert.equal(calls[0].messages[0].content,'ما حالة المبيعات؟');
 await writeFile(evidence+'/emitted-system.txt',calls[0].system);
 log({scenario:'Documented route through real SDK to localhost emulator',status:response.status,contentType:response.headers.get('content-type'),body:text,model:calls[0].model,maxTokens:calls[0].max_tokens,locale:'ar',personaAndSteeringDelivered:true});
 for(const [name,body,status] of [['invalid locale',{locale:'xx',turns:[{role:'user',content:'hi'}]},400],['missing user turn',{locale:'en',turns:[]},400],['too many turns',{locale:'en',turns:Array.from({length:13},()=>({role:'user',content:'hi'}))},400]]){
 const r=await post(body);const text=await r.text();assert.equal(r.status,status);log({guard:name,status:r.status,body:text});}
 assert.equal(calls.length,1);
 const oversized=await post({locale:'en',turns:[{role:'user',content:'x'.repeat(17000)}]});assert.equal(oversized.status,413);log({guard:'body cap',status:oversized.status,body:await oversized.text(),sdkCallsAfterRejectedRequests:calls.length});
 const parse=s=>{let section='';return s.split('\n').flatMap(l=>{if(l.startsWith('## '))section=l.slice(3);const m=/^- \[([^\]]+)\]\(([^)]+)\):/.exec(l);return m?[{section,title:m[1],url:m[2]}]:[];});};
 const liveText=await(await fetch('http://127.0.0.1:5194/llms.txt')).text();const repo=parse(await readFile('llms.txt','utf8'));const live=parse(liveText);
 assert.deepEqual(live.map(({section,title})=>({section,title})),repo.map(({section,title})=>({section,title})));
 for(let i=0;i<repo.length;i++)assert.equal(live[i].url,repo[i].url.startsWith('https://')?repo[i].url:'https://github.com/moeghashim/tensquads-ui/blob/main/'+repo[i].url);
 await writeFile(evidence+'/live-llms.txt',liveText);
 log({scenario:'Repository and running preview indexes',entries:live.length,orderedInventoryAndNormalizedTargetsEqual:true,start:live.filter(x=>x.section==='Start here').map(x=>x.title),sections:[...new Set(live.map(x=>x.section))]});
} finally {
 if(browser)await browser.close();
 for(const child of children){if(child.exitCode===null){child.kill('SIGTERM');await once(child,'exit');}log({childStopped:true,exitCode:child.exitCode,signal:child.signalCode});}
 emulator.closeAllConnections();await new Promise(r=>emulator.close(r));
 await writeFile(evidence+'/live-transcript.json',JSON.stringify(transcript,null,2));
}
