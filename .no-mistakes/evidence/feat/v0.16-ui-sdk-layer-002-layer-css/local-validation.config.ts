import base from './playwright.config';
export default { ...base, reporter: [['list'], ['json', { outputFile: '~/.no-mistakes/evidence/01M9JQV31HDGS6GJZ4YWYGH9SG/playwright.json' }]], outputDir: '.local-validation-tmp/results' };
