import {defineConfig} from '@playwright/test';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const evidence='~/.no-mistakes/evidence/01M8RGH9PRDY1CP3386HQVVJ9C';
export default defineConfig({testDir:root+'.phase-test',testMatch:'*.spec.ts',workers:2,timeout:45000,reporter:[['list'],['json',{outputFile:evidence+'/browser-results.json'}]],outputDir:evidence+'/browser-output',use:{baseURL:'http://127.0.0.1:23581',browserName:'chromium',trace:'retain-on-failure'},webServer:{command:'npm run build:preview && npm --prefix apps/preview run preview',cwd:root,url:'http://127.0.0.1:23581',timeout:180000,reuseExistingServer:false}});
