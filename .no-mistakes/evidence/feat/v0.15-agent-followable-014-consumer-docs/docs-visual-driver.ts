import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { openPreview } from './helpers/preview';
const evidence = '~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
test('repository and served indexes expose the same ordered documents', async ({request}) => {
 const repo = await readFile('llms.txt','utf8');
 const response = await request.get('/llms.txt');
 expect(response.ok()).toBe(true);
 const live = await response.text();
 const entries = (s:string) => Array.from(s.matchAll(/^- \[([^\]]+)\]\(([^)]+)\): (.+)$/gm), ([,name,url,description]) => ({name, url: url.startsWith('https://') ? url : `https://github.com/moeghashim/tensquads-ui/blob/main/${url}`,description}));
 expect(entries(live)).toEqual(entries(repo));
 await writeFile(`${evidence}/served-llms.txt`, live);
});
test('capture the localized Next.js setup and design guide as rendered', async ({page}) => {
 for (const [locale,direction,theme,width] of [['en','ltr','light',1440],['ar','rtl','dark',390]] as const) {
  await page.setViewportSize({width,height:900});
  await openPreview(page,{locale,direction,theme},'/get-started');
  await page.locator('#nextjs-heading').scrollIntoViewIfNeeded();
  await page.screenshot({path:`${evidence}/nextjs-setup-${locale}.png`});
 }
 await page.setViewportSize({width:1440,height:900});
 await openPreview(page,{locale:'en',direction:'ltr',theme:'light'},'/foundations/guide');
 await page.screenshot({path:`${evidence}/design-guide.png`});
});
