import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const repo=fileURLToPath(new URL('../',import.meta.url));
export default {root,server:{host:'127.0.0.1',port:5198,strictPort:true,fs:{allow:[repo]}},resolve:{dedupe:['react','react-dom'],alias:[{find:/^@tensquads\/ui\/(.+)$/,replacement:`${repo}packages/ui/dist/$1/index.js`}]}};
