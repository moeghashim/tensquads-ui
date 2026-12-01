import {defineConfig} from '@playwright/test';
const evidence='~/.no-mistakes/evidence/01M8RGH9PRDY1CP3386HQVVJ9C';
export default defineConfig({testDir:'.',testMatch:'consumer.spec.ts',workers:1,timeout:30000,reporter:[['list'],['json',{outputFile:evidence+'/consumer-results.json'}]],outputDir:evidence+'/consumer-output',use:{browserName:'chromium',viewport:{width:1000,height:1000},trace:'retain-on-failure'}});
