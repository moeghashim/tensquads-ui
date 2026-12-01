import { defineConfig } from '@playwright/test';
import original from './playwright.config';
export default defineConfig({
 ...original,
 testDir:'./e2e',
 testMatch:['preview.spec.ts','.local-components.spec.ts'],
 grep:/catalog filters|catalog group tabs|catalog stages|index evidence/,
 workers:1,
 reporter:[['list'],['json',{outputFile:'~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/components-ar-recheck.json'}]],
 outputDir:'~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/playwright-ar-recheck',
});
