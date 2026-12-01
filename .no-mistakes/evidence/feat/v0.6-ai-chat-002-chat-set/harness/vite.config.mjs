import { defineConfig } from '../apps/preview/node_modules/vite/dist/node/index.js';
import { fileURLToPath } from 'node:url';
export default defineConfig({root:fileURLToPath(new URL('./',import.meta.url)),esbuild:{jsx:'automatic'},resolve:{dedupe:['react','react-dom']},server:{host:'127.0.0.1',port:5198,strictPort:true}});
