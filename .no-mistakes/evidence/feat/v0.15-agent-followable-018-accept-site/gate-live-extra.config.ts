import { defineConfig } from '@playwright/test';
import base from './playwright.config';
const evidence = '~/.no-mistakes/evidence/01M9FNEXFMXS2D6QXNGVG9D2JP';
export default defineConfig(base, {
  outputDir: `${evidence}/live-results`,
  reporter: [['list'], ['json', { outputFile: `${evidence}/extra-report.json` }]],
  use: { ...base.use, screenshot: 'on', trace: 'retain-on-failure' },
});
