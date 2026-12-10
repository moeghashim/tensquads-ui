import { defineConfig } from '@playwright/test';
import base from './playwright.config';
export default defineConfig({ ...base, webServer: undefined, workers: 3, outputDir: '~/.no-mistakes/evidence/01M9ESX7210A0A4CKH685TATAB/final-playwright', reporter: [['list'], ['json', { outputFile: '~/.no-mistakes/evidence/01M9ESX7210A0A4CKH685TATAB/final-evidence-results.json' }]], use: { ...base.use, screenshot: 'on', trace: 'retain-on-failure' } });
