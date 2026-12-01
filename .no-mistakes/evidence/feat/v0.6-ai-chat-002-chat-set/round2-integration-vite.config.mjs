import { defineConfig } from '../../apps/preview/node_modules/vite/dist/node/index.js';
import react from '../../apps/preview/node_modules/@vitejs/plugin-react/dist/index.js';
export default defineConfig({root: new URL('.',import.meta.url).pathname, plugins:[react()], resolve:{dedupe:['react','react-dom']}, server:{host:'127.0.0.1',port:28432,strictPort:true,fs:{allow:['../..']}}});
