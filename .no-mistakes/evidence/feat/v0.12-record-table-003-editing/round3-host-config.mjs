import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({root:new URL('../../.local-record-test',import.meta.url).pathname,plugins:[react()],server:{host:'127.0.0.1',port:5191,strictPort:true,fs:{allow:[new URL('../..',import.meta.url).pathname]}}});
