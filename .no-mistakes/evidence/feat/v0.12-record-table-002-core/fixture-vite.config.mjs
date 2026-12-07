import { defineConfig } from '../apps/preview/node_modules/vite/dist/node/index.js';
import react from '../apps/preview/node_modules/@vitejs/plugin-react/dist/index.js';
export default defineConfig({ root: new URL('.', import.meta.url).pathname, plugins: [react()], server: {host:'127.0.0.1',port:5198,strictPort:true,fs:{allow:[new URL('..',import.meta.url).pathname]} } });
