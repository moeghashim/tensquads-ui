import {defineConfig} from '../apps/preview/node_modules/vite/dist/node/index.js';
export default defineConfig({root:'.local-chat-test',resolve:{dedupe:['react','react-dom']},server:{host:'127.0.0.1',port:5195,strictPort:true,fs:{allow:['.']}}});
