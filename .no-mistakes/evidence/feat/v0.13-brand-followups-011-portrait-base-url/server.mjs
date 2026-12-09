import {createServer as createVite} from '../apps/preview/node_modules/vite/dist/node/index.js';
import {createServer} from 'node:http';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {readFile} from 'node:fs/promises';
const vite=await createVite({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom'});
const server=createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,'http://127.0.0.1:5198');
 if(/^\/(crops|inner|sibling)\//.test(u.pathname)){const name=u.pathname.split('/').at(-1);if(!/^[a-z]+-(bust|full)-\d+\.webp$/.test(name)){res.writeHead(404).end();return}res.setHeader('Content-Type','image/webp');res.end(await readFile(new URL('../packages/ui/dist/squadmates/portraits/'+name,import.meta.url)));return;}
 if(u.pathname==='/'){
 const props={base:u.searchParams.get('base')??'/crops',clientOnly:u.searchParams.has('client')};
 const {App}=await vite.ssrLoadModule('/.portrait-validation/app.jsx');
 const markup=props.clientOnly?'':renderToString(createElement(App,props));
 res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml(req.url,`<!doctype html><html><head><title>Portrait provider consumer</title></head><body><div id="app">${markup}</div><script id="props" type="application/json">${JSON.stringify(props)}</script><script type="module" src="/.portrait-validation/client.jsx"></script></body></html>`));return;
 }
 vite.middlewares(req,res,()=>res.writeHead(404).end());
 }catch(e){console.error(e);res.writeHead(500).end(String(e));}
});server.listen(5198,'127.0.0.1',()=>console.log('Portrait consumer ready 5198'));
async function close(){await vite.close();server.close(()=>process.exit(0));}
process.on('SIGINT',close);process.on('SIGTERM',close);
