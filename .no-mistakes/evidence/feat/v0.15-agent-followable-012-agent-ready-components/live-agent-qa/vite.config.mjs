import { defineConfig } from '../apps/preview/node_modules/vite/dist/node/index.js';
export default defineConfig({root:new URL('.',import.meta.url).pathname,server:{host:'127.0.0.1',port:5192,strictPort:true,fs:{allow:[new URL('..',import.meta.url).pathname]}},resolve:{dedupe:['react','react-dom','@ui-sdk/react','@ui-sdk/core']},esbuild:{jsx:'automatic'}});
