import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile, writeFile, mkdir, readdir, copyFile } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolve, basename } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Icon, ICON_NAMES } from '@tensquads/ui/icons';
import { Node, Squadmate, SquadmatePortraits, kindLabel, nodeHeight, DEFAULT_NODE_WIDTH, graphBounds, resolveFlowPath, edgePath } from '@tensquads/ui/react';
import { createAnthropicProvider, AnthropicProviderConfigError } from '@tensquads/ui/openui/server/anthropic';
const evidence='~/.no-mistakes/evidence/01M9E3HH7NS1TST0TB22CC3G9N';
const root=resolve('.test-public-api');
const log=[]; const record=(x)=>{log.push(x);console.log(x)};
const cli=resolve('packages/ui/dist/cli/tensquads-ui.mjs');
for(const destination of ['public/squadmates/portraits', resolve(root,'absolute/public/squadmates/portraits'), 'static/portraits']){
 const output=execFileSync(process.execPath,[cli,'copy-portraits',destination],{cwd:root,encoding:'utf8'}).trim();
 record(output.replaceAll(root,'<disposable consumer>'));
 const dir=resolve(root,destination); const names=(await readdir(dir)).filter(name=>name.endsWith(".webp")); assert.equal(names.length,52);
 for(const name of names) assert.deepEqual(await readFile(`${dir}/${name}`),await readFile(`packages/ui/dist/squadmates/portraits/${name}`));
 if(destination.includes('public/')) assert.ok(output.includes('baseUrl="/squadmates/portraits"'));
 else assert.ok(output.includes('Serve this folder'));
}
// Re-running after an upgrade replaces an existing crop and preserves unrelated host files.
await writeFile(`${root}/public/squadmates/portraits/petra-bust-64.webp`,'stale');
await writeFile(`${root}/public/squadmates/portraits/host.txt`,'keep');
execFileSync(process.execPath,[cli,'copy-portraits','public/squadmates/portraits'],{cwd:root});
assert.deepEqual(await readFile(`${root}/public/squadmates/portraits/petra-bust-64.webp`),await readFile('packages/ui/dist/squadmates/portraits/petra-bust-64.webp'));
assert.equal(await readFile(`${root}/public/squadmates/portraits/host.txt`,'utf8'),'keep');
record('Upgrade repeat: refreshed stale crop, retained unrelated host file. All 52 copied crops are byte-identical to shipped assets.');
for(const args of [[],['copy-portraits'],['copy-portraits','out','extra'],['unknown']]){
 const r=spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8'}); assert.equal(r.status,1);record(`CLI ${JSON.stringify(args)}: exit ${r.status}, ${r.stderr.trim()}`);
}
await mkdir(`${root}/missing-package/cli`,{recursive:true});
await copyFile(cli,`${root}/missing-package/cli/tensquads-ui.mjs`);
const missing=spawnSync(process.execPath,[`${root}/missing-package/cli/tensquads-ui.mjs`,'copy-portraits','out'],{cwd:root,encoding:'utf8'});
assert.equal(missing.status,1);assert.match(missing.stderr,/Portrait source folder is missing/);record(`Missing packaged assets: exit 1, ${missing.stderr.trim().replaceAll(root,'<disposable consumer>')}`);
const requests=[];
const api=http.createServer(async(req,res)=>{
 let raw='';for await(const c of req)raw+=c;
 requests.push({path:req.url,body:JSON.parse(raw)});
 res.writeHead(200,{'content-type':'text/event-stream'});
 for(const event of [
 {type:'message_start',message:{id:'msg_local',type:'message',role:'assistant',content:[],model:'claude-haiku-5-5',stop_reason:null,stop_sequence:null,usage:{input_tokens:1,output_tokens:0}}},
 {type:'content_block_start',index:0,content_block:{type:'text',text:''}},
 {type:'content_block_delta',index:0,delta:{type:'text_delta',text:'Local streamed reply'}},
 {type:'content_block_stop',index:0},
 {type:'message_delta',delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:3}},
 {type:'message_stop'}])res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
 res.end();
});
await new Promise(r=>api.listen(0,'127.0.0.1',r));
process.env.ANTHROPIC_BASE_URL=`http://127.0.0.1:${api.address().port}`;
try{
 for(const [options,expected] of [[undefined,1024],[{maxTokens:4096},4096]]){
  const provider=createAnthropicProvider('synthetic-local-key',undefined,options);let text='';
  for await(const chunk of provider.stream({system:'Local validation',turns:[{role:'user',content:'Synthetic request'}]}))text+=chunk;
  assert.equal(text,'Local streamed reply');assert.equal(requests.at(-1).body.max_tokens,expected);
  record(`Real Anthropic SDK -> localhost ${requests.at(-1).path}: max_tokens=${expected}; received "${text}".`);
 }
 for(const value of [0,-1,1.5,NaN,Infinity,'4096']){
  assert.throws(()=>createAnthropicProvider('synthetic-local-key',undefined,{maxTokens:value}),e=> e instanceof AnthropicProviderConfigError && e.code==='invalid_max_tokens');
 }
 assert.equal(requests.length,2);record('Invalid maxTokens (0, -1, fraction, NaN, Infinity, string): typed invalid_max_tokens error; zero additional HTTP requests.');
}finally{await new Promise(r=>api.close(r));delete process.env.ANTHROPIC_BASE_URL;}
const graph={nodes:[{id:'a',kind:'start',title:'Start',position:{x:-50,y:10}},{id:'b',kind:'agent',title:'Research',position:{x:200,y:10}},{id:'c',kind:'end',title:'End',position:{x:450,y:10}},{id:'d',kind:'note',title:'Detached',position:{x:200,y:150}}],edges:[{id:'ab',from:'a',to:'b'},{id:'bc',from:'b',to:'c'}]};
assert.equal(DEFAULT_NODE_WIDTH,180);assert.equal(kindLabel('agent','en'),'Agent');assert.equal(kindLabel('agent','ar'),'وكيل');
assert.equal(graphBounds([]),null);
assert.deepEqual(graphBounds([{x:-20,y:30,width:100,height:40},{x:200,y:-10,width:50,height:10}]),{x:-20,y:-10,width:270,height:80});
const traced=resolveFlowPath(graph,true,['b']);assert.deepEqual([...traced.nodes].sort(),['a','b','c']);assert.deepEqual([...traced.edges].sort(),['ab','bc']);
assert.equal(resolveFlowPath(graph,false,['b']),null);assert.equal(resolveFlowPath(graph,true,['missing']),null);
const h=nodeHeight(graph.nodes[1]);assert.ok(h>0);assert.ok(nodeHeight({...graph.nodes[1],kind:'if-else',branches:['Yes','No']})>h);
record(`Public workflow helpers: width=${DEFAULT_NODE_WIDTH}, agent labels Agent / وكيل, default height=${h}; negative-coordinate union=(-20,-10,270,80); selected b traces a,b,c and ab,bc; detached d excluded; disabled/unknown selection gives null.`);
assert.equal(ICON_NAMES.length,44);assert.ok(Object.isFrozen(ICON_NAMES));
const el=React.createElement;
const ui=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/'){
   const locale=url.searchParams.get('locale')==='ar'?'ar':'en';const theme=url.searchParams.get('theme')==='dark'?'dark':'light';
   const icons=ICON_NAMES.map((name,i)=>el('span',{key:name,style:{display:'inline-flex',gap:8,padding:8}},el(Icon,{name,size:i%3===0?28:i%3===1?16:14,label:name}),name));
   const markup=renderToStaticMarkup(el('main',{style:{padding:32}},el('h1',null,locale==='ar'?'واجهات الحزمة العامة':'Public package consumer'),el('button',{id:'focus-target'},locale==='ar'?'متابعة':'Continue'),el('p',null,el(Icon,{name:'search'}),' Decorative search ',el(Icon,{name:'shield',label:'Guardrails'}),' Named shield ',el(Icon,{name:'play',label:'   '}),' Blank label'),el('section',{'aria-label':'All public icons'},...icons),el('section',{'aria-label':'Copied portraits'},el(SquadmatePortraits,{baseUrl:'/squadmates/portraits'},el(Squadmate,{agent:'petra',state:'planning',size:32,locale}),el(Squadmate,{agent:'petra',state:'running',size:96,locale}))),el('h2',null,'Workflow using public helpers'),el('div',{style:{position:'relative',height:240}},...graph.nodes.map(n=>el('div',{key:n.id,style:{position:'absolute',insetInlineStart:n.position.x+50,top:n.position.y,width:DEFAULT_NODE_WIDTH}},el(Node,{kind:n.kind,title:n.title,locale,selected:traced.nodes.has(n.id)})))),el('output',null,`Selected path: ${[...traced.nodes].sort().join(' → ')}; ${kindLabel('agent',locale)}`)));
   res.writeHead(200,{'content-type':'text/html'});res.end(`<!doctype html><html lang="${locale}" dir="${locale==='ar'?'rtl':'ltr'}" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>@layer ui-sdk,tensquads;</style><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/base.css"></head><body>${markup}</body></html>`);return;
  }
  let file;
  if(['tokens.css','styles.css','base.css','fonts.css'].includes(basename(url.pathname)))file=import.meta.resolve(`@tensquads/ui/${basename(url.pathname)}`);
  else if(url.pathname.endsWith('.css'))file=resolve('packages/ui/dist/styles',basename(url.pathname));
  else if(url.pathname.startsWith('/squadmates/portraits/'))file=`${root}/public${url.pathname}`;
  else if(url.pathname.startsWith('/fonts/'))file=resolve('packages/ui/dist',`.${url.pathname}`);
  else {res.writeHead(404);res.end();return;}
  res.writeHead(200,{'content-type':url.pathname.endsWith('.css')?'text/css':url.pathname.endsWith('.webp')?'image/webp':'font/woff2'});res.end(await readFile(file.startsWith('file:')?new URL(file):file));
 }catch(e){res.writeHead(500);res.end(String(e));}
});
await writeFile(`${evidence}/public-api-runtime.log`,log.join('\n')+'\n');
await new Promise(r=>ui.listen(5198,'127.0.0.1',r));record('Disposable consumer listening at http://127.0.0.1:5198');
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>ui.close(()=>process.exit(0)));
