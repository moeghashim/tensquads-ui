import base from '../playwright.config';
import { defineConfig } from '@playwright/test';
export default defineConfig({...base, testDir:'../e2e', webServer:undefined, use:{...base.use,baseURL:'http://127.0.0.1:5197'},outputDir:'~/.no-mistakes/evidence/01M9CXBQ021SQ1HP6QTFEZKNQA/targeted-results',reporter:[['list'],['json',{outputFile:'~/.no-mistakes/evidence/01M9CXBQ021SQ1HP6QTFEZKNQA/targeted-results.json'}]]});
