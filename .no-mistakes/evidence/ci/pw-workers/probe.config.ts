import current from '../playwright.config';
import base from './base';
export default { ...(process.env.PROBE_BASE === '1' ? base : current), testDir: './tasks', webServer: undefined, reporter: [['json']], outputDir: './results' };
