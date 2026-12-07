import { defineConfig } from '@playwright/test';
import config from './playwright.config';
export default defineConfig(config, {
  reporter: [['list'], ['json', { outputFile: '~/.no-mistakes/evidence/01M986H2Z8AZD0EN3Y7W7NVSC5/targeted-results.json' }]],
  outputDir: '~/.no-mistakes/evidence/01M986H2Z8AZD0EN3Y7W7NVSC5/playwright',
  workers: 2,
});
