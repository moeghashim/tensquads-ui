import { defineConfig } from '@playwright/test';
import base from './playwright.config';
const evidence = '~/.no-mistakes/evidence/01M96G57TE9PHED70CFFS9S10X';
export default defineConfig({
  ...base,
  retries: 0,
  workers: 1,
  outputDir: `${evidence}/boundary-results`,
  reporter: [['list'], ['json', { outputFile: `${evidence}/boundary-report.json` }]],
  use: { ...base.use, screenshot: 'on', trace: 'on' },
});
