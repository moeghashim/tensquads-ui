import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {once} from 'node:events';
import {chromium,expect} from '@playwright/test';
const evidence='~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
const events=[]; const children=[]; const logs=[]; let browser;
const reply='تم التحقق محلياً.\n\n```openui\nroot = Badge("جاهز", "success")\n```';
const upstream=[];
const emulator=createServer(async(req,res)=>{
 let body='';for await(const part of req) body+=part;
 const data=JSON.parse(body);upstream.push(data);
 res.writeHead(200,{'content-type':'text/event-stream'});
 const send=(type,rest)=>res.write(`event: ${type}\ndata: ${JSON.stringify({type,...rest})}\n\n`);
 send('message_start',{message:{id:'msg_local',type:'message',role:'assistant',model:data.model,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:0}}});
 send('content_block_start',{index:0,content_block:{type:'text',text:''}});
 send('content_block_delta',{index:0,delta:{type:'text_delta',text:reply}});
 send('content_block_stop',{index:0});
 send('message_delta',{delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:12}});
 send('message_stop',{});res.end();
});
await new Promise(r=>emulator.listen(0,'127.0.0.1',r));
function child(cmd,args,opts={}){const p=spawn(cmd,args,{stdio:['ignore','pipe','pipe'],...opts});children.push(p);p.stdout.on('data',d=>logs.push(d.toString()));p.stderr.on('data',d=>logs.push(d.toString()));p.on('error',e=>logs.push(String(e)));return p;}
async function ready(url,p){const deadline=Date.now()+40000;while(Date.now()<deadline){if(p.exitCode!==null)throw Error(`server exited ${p.exitCode}: ${logs.join('')}`);try{if((await fetch(url)).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error(`server unavailable ${url}: ${logs.join('')}`);}
try{
 const next=child('./node_modules/node/bin/node',['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','5196'],{cwd:'.test-docs-consumer',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',ANTHROPIC_API_KEY:'synthetic-local-only',ANTHROPIC_AUTH_TOKEN:'',ANTHROPIC_BASE_URL:`http://127.0.0.1:${emulator.address().port}`}});
 await ready('http://127.0.0.1:5196',next);
 browser=await chromium.launch();
 const context=await browser.newContext({colorScheme:'light',viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5196');
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await expect(page.getByRole('heading',{name:'نظرة عامة على المتجر',exact:true})).toBeVisible();
 const portrait=page.locator('img[src^="/squadmates/portraits/"]').first(); await expect(portrait).toBeVisible();
 assert(await portrait.evaluate(i=>i.complete&&i.naturalWidth>0));
 const menuImage=page.locator('[data-onboarding-stage="menu"] img[src*="/_next/static/media"]').first();
 await expect(menuImage).toBeVisible();assert(await menuImage.evaluate(i=>i.complete&&i.naturalWidth>0));
 await page.screenshot({path:`${evidence}/next-consumer-node20.png`,fullPage:true});
 events.push({scenario:'Next.js setup on Node 20.9.0',status:200,theme:await page.locator('html').getAttribute('data-theme'),portrait:await portrait.getAttribute('src'),onboardingPhoto:await menuImage.getAttribute('src'),browserErrors:errors.slice()});
 await page.evaluate(()=>localStorage.setItem('tensquads.theme','light'));
 await page.goto('http://127.0.0.1:5196/fixed');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('html')).toHaveAttribute('dir','rtl');
 await page.screenshot({path:`${evidence}/next-fixed-dark-rtl.png`,fullPage:true});
 events.push({scenario:'Fixed dark theme survives light storage and system preference',theme:await page.locator('html').getAttribute('data-theme'),dir:'rtl'});
 async function post(body){return fetch('http://127.0.0.1:5196/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:typeof body==='string'?body:JSON.stringify(body)});}
 for(const locale of ['en','ar']){
  const response=await post({locale,turns:[{role:'user',content:locale==='ar'?'اعرض المبيعات':'Show sales'}]});assert.equal(response.status,200);assert.equal(await response.text(),reply);
  const input=upstream.at(-1);assert.equal(input.model,'claude-haiku-5-5');assert.equal(input.max_tokens,2048);assert(input.system.includes('You are Petra, the lead squadmate for an online store.'));assert(input.system.includes('Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.'));assert(input.system.includes('```openui'));
  assert(locale==='ar'?/[\u0600-\u06ff]/.test(input.system.slice(0,100)):/Chat reply format/.test(input.system.slice(0,100)));
  for(const name of ['StatTile','BarChart','ApprovalCard']) assert(input.system.includes(`### ${name}`));
  events.push({scenario:`Documented route with ${locale} through real Anthropic SDK and local emulator`,httpStatus:response.status,model:input.model,maxTokens:input.max_tokens,promptPrefix:input.system.slice(0,200),reply});
 }
 const before=upstream.length;
 for(const [name,body,status,code] of [
  ['missing user turn',{turns:[]},400,'missing_user_turn'],
  ['assistant last turn',{turns:[{role:'assistant',content:'hello'}]},400,'missing_user_turn'],
  ['unsupported locale',{locale:'fr',turns:[]},400,'invalid_request'],
  ['malformed JSON','{broken',400,'invalid_json'],
  ['oversized body',{turns:[{role:'user',content:'x'.repeat(17000)}]},413,'body_too_large'],
  ['too many turns',{turns:Array.from({length:13},()=>({role:'user',content:'test'}))},400,'too_many_turns']
 ]){const res=await post(body);const result=await res.json();assert.equal(res.status,status);assert.equal(result.error,code);events.push({scenario:name,httpStatus:res.status,body:result});}
 assert.equal(upstream.length,before);
 await page.goto('http://127.0.0.1:5196/chat-proof');
 const request=page.waitForRequest(r=>r.url().endsWith('/api/chat')&&r.method()==='POST');
 await page.getByRole('textbox').fill('اعرض المبيعات');await page.getByRole('textbox').press('Enter');
 const sent=(await request).postDataJSON();assert.equal(sent.locale,'ar');
 await expect(page.getByText('جاهز',{exact:true})).toBeVisible();
 await page.screenshot({path:`${evidence}/next-arabic-chat.png`,fullPage:true});
 events.push({scenario:'Real useChat posts Arabic locale and renders streamed OpenUI Badge',request:sent,renderedBadge:await page.getByText('جاهز',{exact:true}).textContent()});
 assert.deepEqual(errors,[]);
 await context.close();
 const preview=child('mise',['exec','--','pnpm','--filter','@tensquads/preview','run','preview'],{env:{...process.env,PREVIEW_PORT:'5195',MISE_TRUSTED_CONFIG_PATHS:`${process.cwd()}/mise.toml`}});
 await ready('http://127.0.0.1:5195/llms.txt',preview);
 const live=await (await fetch('http://127.0.0.1:5195/llms.txt')).text();
 const repo=await readFile('llms.txt','utf8');
 function index(text){let section;const result=[];for(const line of text.split('\n')){if(line.startsWith('## '))section=line.slice(3);const match=/^- \[([^\]]+)\]\(([^)]+)\): (.+)$/.exec(line);if(match)result.push({section,title:match[1],target:match[2].replace('https://github.com/moeghashim/tensquads-ui/blob/main/',''),description:match[3]});}return result;}
 assert.deepEqual(index(live),index(repo));
 await writeFile(`${evidence}/live-llms.txt`,live);
 await writeFile(`${evidence}/index-parity.json`,JSON.stringify({entries:index(live).length,sections:[...new Set(index(live).map(e=>e.section))],entriesInSameOrder:true,entries:index(live)},null,2));
 events.push({scenario:'Repository and served index have identical semantic entries and order',entries:index(live).length,sections:[...new Set(index(live).map(e=>e.section))]});
 console.log(JSON.stringify(events,null,2));
 await writeFile(`${evidence}/consumer-live-results.json`,JSON.stringify(events,null,2));
}finally{
 if(browser)await browser.close();
 for(const p of children.reverse()){if(p.exitCode===null){const done=once(p,'exit');p.kill('SIGTERM');const timer=setTimeout(()=>p.kill('SIGKILL'),5000);await done;clearTimeout(timer);}}
 emulator.closeAllConnections();await new Promise(r=>emulator.close(r));
 await writeFile(`${evidence}/consumer-servers.log`,logs.join(''));
}
