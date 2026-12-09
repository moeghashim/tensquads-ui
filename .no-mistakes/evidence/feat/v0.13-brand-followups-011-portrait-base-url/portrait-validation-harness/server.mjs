import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {App,agents} from './app.mjs';
import {fileURLToPath} from 'node:url';
const root=new URL('./',import.meta.url);
const crop= new URL('./',import.meta.resolve('@tensquads/ui/squadmates/portraits/petra-bust-64.webp'));
console.log('Packed export:',fileURLToPath(crop));
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://127.0.0.1:5198');let file;
 if(url.pathname==='/ssr'||url.pathname==='/vite'||url.pathname==='/webpack'){
 const ssr=url.pathname==='/ssr';const mode=url.pathname==='/webpack'?'webpack':'vite';
 const markup=ssr?renderToString(createElement(App,{base:url.searchParams.get('base')??'/crops'})):'';
 res.setHeader('content-type','text/html; charset=utf-8');res.end(`<!doctype html><html lang="en"><head><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/styles.css"><style>body{font:16px system-ui;padding:24px}section[aria-label=Roster],main>div{display:flex;flex-wrap:wrap;gap:12px}h2{font-size:16px}button{margin:16px}</style></head><body><div id="root">${markup}</div><script type="module" src="/${mode}/client.js"></script></body></html>`);return;
 }
 if(/^\/(crops|inner|sibling|changed)\//.test(url.pathname)||/^\/[a-z]+-(bust|full)-\d+\.webp$/.test(url.pathname))file=new URL(url.pathname.split('/').at(-1),crop);
 else if(url.pathname==='/tokens.css')file=new URL('package/packages/ui/dist/tokens/tokens.css',root);
 else if(url.pathname==='/styles.css')file=new URL('package/packages/ui/dist/styles/styles.css',root);
 else if(url.pathname.endsWith('.css'))file=new URL('package/packages/ui/dist/styles'+url.pathname,root);
 else if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
 else if(url.pathname.startsWith('/fonts/'))file=new URL('package/packages/ui/dist'+url.pathname,root);
 else if(url.pathname.startsWith('/vite/')||url.pathname.startsWith('/webpack/')||url.pathname.startsWith('/assets/'))file=new URL(url.pathname.startsWith('/assets/')?'vite'+url.pathname:url.pathname.slice(1),root);
 else {res.writeHead(404);res.end();return;}
 const data=await readFile(file);res.setHeader('content-type',file.pathname.endsWith('.webp')?'image/webp':file.pathname.endsWith('.js')?'text/javascript':file.pathname.endsWith('.css')?'text/css':'application/octet-stream');res.end(data);
 }catch(e){res.writeHead(500);res.end(String(e))}});
server.listen(5198,'127.0.0.1',()=>console.log('Disposable consumer http://127.0.0.1:5198'));
process.on('SIGTERM',()=>server.close(()=>process.exit(0)));process.on('SIGINT',()=>server.close(()=>process.exit(0)));
