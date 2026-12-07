import { defineConfig } from 'vite';
export default defineConfig({ root: '.local-validation', server: {host:'127.0.0.1',port:5199,strictPort:true,fs:{allow:['..']}}, esbuild:{jsx:'automatic'} });
