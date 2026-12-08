import { defineConfig } from '@playwright/test';
import base from './playwright.config';
const evidence = '~/.no-mistakes/evidence/01M9B3KR42MR0AC87CR8BNGY05';
export default defineConfig({ ...base, workers: 1, reporter: [['list'], ['json', { outputFile: `${evidence}/live-report.json` }]], outputDir: `${evidence}/playwright-output` });
