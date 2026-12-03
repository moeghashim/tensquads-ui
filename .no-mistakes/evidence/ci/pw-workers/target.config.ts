import base from '../playwright.config';
export default {
  ...base,
  testDir: '.',
  testMatch: 'probe.spec.ts',
  webServer: undefined,
  reporter: [['json']],
  outputDir: './results',
};
