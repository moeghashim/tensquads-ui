import {defineConfig} from '../../apps/preview/node_modules/vite/dist/node/index.js';
import {fileURLToPath} from 'node:url';
export default defineConfig({root:fileURLToPath(new URL('.',import.meta.url)),cacheDir:'.vite',server:{host:'127.0.0.1',port:5192,strictPort:true,fs:{allow:[fileURLToPath(new URL('../..',import.meta.url))]}},resolve:{dedupe:['react','react-dom','@ui-sdk/core','@ui-sdk/react']}});
