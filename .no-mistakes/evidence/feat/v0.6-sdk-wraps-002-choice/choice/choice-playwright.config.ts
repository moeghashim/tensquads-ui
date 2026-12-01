import { defineConfig } from '@playwright/test';
import original from '../playwright.config';
export default defineConfig({ ...original, webServer: { ...original.webServer, cwd: process.cwd() }, testDir: '../e2e', workers: 2, reporter: [['json', { outputFile: '~/.no-mistakes/evidence/01M8RG7ZFSAF3G9G1N8MKBAZA1/choice/preview-results.json' }]], outputDir: '~/.no-mistakes/evidence/01M8RG7ZFSAF3G9G1N8MKBAZA1/choice/playwright' });
