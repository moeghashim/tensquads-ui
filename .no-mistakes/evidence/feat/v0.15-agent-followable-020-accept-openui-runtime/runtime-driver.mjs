import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium,expect} from '@playwright/test';
import {buildSystemPrompt} from '@tensquads/ui/openui/server';
const evidence='~/.no-mistakes/evidence/01M9FSBT0SQ536XWT31SQ2KGVV';
const results=[];
for(const locale of ['en','ar']) for(const mode of ['ui','chat']) {
 const prompt=buildSystemPrompt({locale,mode,persona:'You are Petra.',extra:'Use registered components for store summaries.'});
 await writeFile(`${evidence}/prompt-${locale}-${mode}.txt`,prompt);
 assert(!prompt.includes('Root('),'Emitted instructions must not name a nonexistent Root component');
 assert(prompt.includes('root = <Component>(...)'),'Instructions must allow a registered component at root');
 assert(prompt.includes('Card(')&&prompt.includes('Badge('),'Registered component catalogue remains available');
 assert(prompt.includes('You are Petra.')&&prompt.includes('Use registered components for store summaries.'));
 results.push({scenario:'emitted system prompt',locale,mode,rootRules:prompt.split('\n').filter(l=>l.includes('root = <Component>'))});
}
const requirePreview=createRequire(process.cwd()+'/apps/preview/package.json');
const {createServer}=await import(pathToFileURL(requirePreview.resolve('vite')));
let server,browser;
try {
 server=await createServer({configFile:false,root:process.cwd()+'/.review/openui-live',cacheDir:process.cwd()+'/.review/openui-live/cache',server:{host:'127.0.0.1',port:0,fs:{allow:[process.cwd()]}}});
 await server.listen();
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1100},reducedMotion:'reduce'});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 await page.goto(server.resolvedUrls.local[0]);
 await expect(page.getByRole('heading',{name:'OpenUI runtime acceptance'})).toBeVisible();
 const region=n=>page.getByRole('region',{name:n,exact:true});
 async function checkLocale(chat,override,expected,label){
  await page.getByLabel('Chat locale',{exact:true}).selectOption(chat);
  await page.getByLabel('Component locale',{exact:true}).selectOption(override);
  const ar=expected==='ar';
  await expect(region('ApprovalCard').getByRole('button',{name:ar?'موافقة':'Approve',exact:true})).toBeVisible();
  await expect(region('BarChart')).toContainText(ar?'رسم بياني':'Chart');
  await expect(region('BulkGeneration').getByText(ar?'مراجعة':'Review',{exact:true})).toBeVisible();
  await expect(region('ChatLauncher').getByRole('button',{name:ar?'اسأل بيترا':'Ask Petra',exact:true})).toBeVisible();
  await expect(region('Distribution')).toContainText(ar?'التوزيع':'Distribution:');
  await expect(region('Distribution').getByText(ar?'٤٠':'40',{exact:true})).toBeVisible();
  await expect(region('RecordTable')).toContainText(ar?'ر.س.':'SAR');
  await expect(region('RecordTable').getByRole('gridcell',{name:new Intl.NumberFormat(ar?'ar-EG-u-nu-arab':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(120),exact:true})).toBeVisible();
  await expect(region('Squadmate').getByRole('img',{name:ar?'بترا، تخطيط':'Petra, Planning',exact:true})).toBeVisible();
  assert.deepEqual(await page.evaluate(()=>window.renderErrors),[]);
  results.push({scenario:label,chat,override,expected,adapters:['ApprovalCard','BarChart','BulkGeneration','ChatLauncher','Distribution','RecordTable','Squadmate'],accessibleUI:await page.locator('main').ariaSnapshot()});
  await page.screenshot({path:`${evidence}/${label}.png`,fullPage:true});
 }
 await checkLocale('default','inherit','en','default-english');
 await checkLocale('ar','inherit','ar','arabic-chat-inheritance');
 await checkLocale('en','inherit','en','english-chat-inheritance');
 await checkLocale('ar','en','en','english-override-arabic-chat');
 await checkLocale('en','ar','ar','arabic-override-english-chat');
 await checkLocale('ar','null','ar','null-locale-arabic-chat');
 const root=region('Root program');
 await expect(root.getByText('Ready',{exact:true})).toBeVisible();
 await page.screenshot({path:`${evidence}/badge-root.png`,fullPage:true});
 const readme=await readFile('README.md','utf8');
 const program=readme.split('## OpenUI client')[1].split('## OpenUI server')[0].match(/```openui\n([\s\S]*?)\n```/)[1].trim();
 await page.getByLabel('OpenUI program',{exact:true}).fill(program);
 for(const text of ['Store summary','Today','Ready','142']) await expect(root.getByText(text,{exact:true})).toBeVisible();
 assert.deepEqual(await page.evaluate(()=>window.renderErrors),[]);
 results.push({scenario:'Badge and README Card roots render',program,accessibleUI:await root.ariaSnapshot()});
 await page.screenshot({path:`${evidence}/readme-card-root.png`,fullPage:true});
 assert.deepEqual(errors,[]);
 await writeFile(`${evidence}/runtime-results.json`,JSON.stringify({status:'passed',results,browserErrors:errors},null,2));
 console.log(JSON.stringify({status:'passed',scenarios:results.map(({scenario,locale,mode,chat,override,expected})=>({scenario,locale,mode,chat,override,expected}))},null,2));
} catch(error) {
 await writeFile(`${evidence}/runtime-failure.txt`,error.stack);
 throw error;
} finally {
 await browser?.close();
 await server?.close();
}
