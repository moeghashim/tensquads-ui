import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './e2e', workers: 1, reporter: [['list'], ['json', {outputFile:'~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/existing-tests.json'}]], outputDir: '~/.no-mistakes/evidence/01M8RG77NMF02R2RGXCB7GWZN9/playwright-results', use: {baseURL:'http://127.0.0.1:5187', browserName:'chromium'} });
