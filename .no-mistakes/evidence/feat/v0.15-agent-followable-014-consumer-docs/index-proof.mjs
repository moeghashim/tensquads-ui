import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
const evidence='~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
const server=spawn('pnpm',['--filter','@tensquads/preview','run','preview'],{env:{...process.env,PREVIEW_PORT:'5197'},stdio:['ignore','pipe','pipe'],detached:true});
let log='';server.stdout.on('data',data=>log+=data);server.stderr.on('data',data=>log+=data);
let browser;
try {
 const deadline=Date.now()+30000;
 while(true){try{const r=await fetch('http://127.0.0.1:5197/llms.txt');if(r.ok)break;}catch{} if(server.exitCode!==null||Date.now()>deadline)throw Error(log);await new Promise(r=>setTimeout(r,100));}
 const index=await (await fetch('http://127.0.0.1:5197/llms.txt')).text();
 const repo=await readFile('llms.txt','utf8');
 const entries=text=>[...text.matchAll(/^## (.+)$|^- \[([^\]]+)\]\(([^)]+)\):/gm)].map(m=>m[1]?{section:m[1]}:{title:m[2],target:m[3].replace('https://github.com/moeghashim/tensquads-ui/blob/main/','')});
 assert.deepEqual(entries(index),entries(repo));
 await writeFile(evidence+'/live-llms.txt',index);
 await writeFile(evidence+'/index-parity.json',JSON.stringify({contract:'Task 014: repository and live indexes list the same entries and order',entries:entries(index)},null,2));
 browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto('http://127.0.0.1:5197/get-started?locale=en&dir=ltr&theme=light');await page.locator('html[data-hydrated="true"]').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:evidence+'/get-started-desktop.png',animations:'disabled'});
 await page.goto('http://127.0.0.1:5197/foundations/guide?locale=en&dir=ltr&theme=light');await page.locator('html[data-hydrated="true"]').waitFor();await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:evidence+'/design-guide-desktop.png',animations:'disabled'});
 console.log('Live /llms.txt matches all repository index entries, section order and target order. Rendered setup and guide screenshots captured.');
}finally{
 if(browser)await browser.close();
 const stopped=once(server,'exit');process.kill(-server.pid,'SIGTERM');await stopped;
 await writeFile(evidence+'/index-preview-server.log',log);
}
