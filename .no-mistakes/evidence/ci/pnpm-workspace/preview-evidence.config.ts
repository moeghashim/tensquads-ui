import base from '../playwright.config';
export default { ...base, testDir: '../e2e', use: { ...base.use, screenshot: 'on' } };
