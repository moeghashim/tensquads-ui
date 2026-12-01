import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir:'./e2e', testMatch: ['preview.spec.ts','phase-components.spec.ts'],
 fullyParallel:false, workers:1, timeout:60000,
 outputDir:'~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/current-validation/recheck-results',
 reporter:[['list'],['json',{outputFile:'~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/current-validation/recheck-results.json'}]],
 use:{baseURL:'http://127.0.0.1:5197',browserName:'chromium',viewport:{width:1440,height:900}},
 webServer:{command:'npm --prefix apps/preview run preview',url:'http://127.0.0.1:5197',reuseExistingServer:false,timeout:180000}
});
