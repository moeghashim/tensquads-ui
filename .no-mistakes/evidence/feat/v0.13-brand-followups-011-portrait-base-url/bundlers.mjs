import {mkdir,symlink,writeFile,readFile,stat} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,dirname,join} from 'node:path';
import {createServer} from 'node:http';
import {chromium,expect} from '@playwright/test';
import webpack from 'webpack';
import {build} from '../apps/preview/node_modules/vite/dist/node/index.js';
const root=process.cwd(),fixture=resolve('.portrait-validation/packed'),evidence='~/.no-mistakes/evidence/01M9CXBQ021SQ1HP6QTFEZKNQA';
await mkdir(join(fixture,'node_modules/@tensquads'),{recursive:true});await symlink('../../package',join(fixture,'node_modules/@tensquads/ui'));
const requireConsumer=createRequire(join(fixture,'entry.mjs'));
const agents=['petra','pisa','kyoto','rio','zurich','giza','machu','angkor','delphi','sydney','greenwich','alexandria','venice'];
const exports=[];
for(const agent of agents)for(const crop of ['bust-64','bust-128','full-160','full-320']){
 const name=`${agent}-${crop}.webp`,path=requireConsumer.resolve('@tensquads/ui/squadmates/portraits/'+name);const bytes=await readFile(path);
 expect(bytes.toString('ascii',0,4)).toBe('RIFF');expect(bytes.toString('ascii',8,12)).toBe('WEBP');exports.push({name,bytes:bytes.length,resolved:path.slice(root.length+1)});
}
await writeFile(join(fixture,'entry.mjs'),`import React from 'react';import {createRoot} from 'react-dom/client';import {Squadmate,SQUADMATES} from '@tensquads/ui/squadmates';const e=React.createElement;createRoot(document.getElementById('app')).render(e('main',null,e('h1',null,'Packed client-only portraits'),e('section',{style:{display:'flex',flexWrap:'wrap',gap:16}},SQUADMATES.flatMap(m=>[32,64].map(size=>e('div',{key:m.name+size},e(Squadmate,{agent:m.name.toLowerCase(),size,state:'planning'}),m.name+' '+size))))));`);
await writeFile(join(fixture,'index.html'),'<html><head><title>Packed consumer</title></head><body><div id="app"></div><script type="module" src="./entry.mjs"></script></body></html>');
await build({configFile:false,root:fixture,base:'/vite/',logLevel:'error',build:{outDir:resolve('.portrait-validation/vite'),assetsInlineLimit:0}});
await new Promise((ok,bad)=>{const c=webpack({mode:'production',context:fixture,entry:'./entry.mjs',output:{path:resolve('.portrait-validation/webpack'),filename:'bundle.js',publicPath:'/webpack/'},module:{rules:[{test:/\.webp$/,type:'asset/resource'}]}});c.run((err,s)=>{c.close(()=>err||s.hasErrors()?bad(err??new Error(s.toString({all:false,errors:true}))):ok())})});
await writeFile(resolve('.portrait-validation/webpack/index.html'),'<html><head><title>Webpack packed consumer</title></head><body><div id="app"></div><script src="/webpack/bundle.js"></script></body></html>');
const server=createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p.endsWith('/'))p+='index.html';if(!/^\/(vite|webpack)\//.test(p)||p.includes('..')){res.writeHead(404).end();return}const f=resolve('.portrait-validation'+p);res.setHeader('Content-Type',p.endsWith('.html')?'text/html':p.endsWith('.webp')?'image/webp':'text/javascript');res.end(await readFile(f))}catch{res.writeHead(404).end()}});await new Promise(ok=>server.listen(5199,'127.0.0.1',ok));
let browser;const runs=[];
try{
 browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:900}});
 for(const bundler of ['vite','webpack']){const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:5199/'+bundler+'/');await expect(page.locator('img')).toHaveCount(26);await expect.poll(()=>page.locator('img').evaluateAll(xs=>xs.every(x=>x.complete&&x.naturalWidth>0))).toBe(true);expect(errors).toEqual([]);const images=await page.locator('img').evaluateAll(xs=>xs.map(x=>({src:x.src,srcset:x.srcset,loaded:x.complete&&x.naturalWidth>0})));for(const image of images)for(const url of [image.src,...image.srcset.split(',').map(c=>new URL(c.trim().split(/\s+/)[0],page.url()).href)]){const r=await page.request.get(url);expect(r.ok()).toBe(true);expect(r.headers()['content-type']).toBe('image/webp')}runs.push({bundler,images,errors});await page.screenshot({path:evidence+'/packed-'+bundler+'.png',fullPage:true});}
 await writeFile(evidence+'/packed-consumer-runtime.json',JSON.stringify({exports,runs},null,2));console.log('All 52 packed crop exports resolve to WebP files; Vite and webpack browser consumers load all 26 portraits and all srcSet candidates without provider setup.');
}finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
