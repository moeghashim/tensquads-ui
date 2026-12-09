import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./',import.meta.url));
const req=createRequire(new URL('../apps/preview/package.json',import.meta.url));
const {build}=await import(req.resolve('vite'));
await build({configFile:false,root,base:'/',logLevel:'warn',build:{outDir:root+'vite',assetsInlineLimit:0,rollupOptions:{input:root+'client.mjs',output:{entryFileNames:'client.js'}}}});
const webpack=createRequire(import.meta.url)('webpack');
await new Promise((resolve,reject)=>{const c=webpack({mode:'production',context:root,entry:root+'client.mjs',output:{path:root+'webpack',filename:'client.js',publicPath:'/webpack/'}});c.run((err,stats)=>c.close(closeErr=>err||closeErr||stats.hasErrors()?reject(err??closeErr??new Error(stats.toString('errors-only'))):resolve()))});
console.log('Built real packed-package browser consumers with Vite and webpack 5');
