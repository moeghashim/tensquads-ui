import { defineConfig } from '@playwright/test';
import base from './playwright.config';
const evidence = '~/.no-mistakes/evidence/01M9CVKTK1GNE3X4C9T2NH1DXQ';
export default defineConfig({ ...base, workers: 2, outputDir: `${evidence}/browser-results`, reporter: [['list'], ['json', {outputFile: `${evidence}/results.json`}]] });
