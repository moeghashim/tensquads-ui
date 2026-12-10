import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('published repository and live indexes have equal inventory, order, and descriptions', async ({request}) => {
 const evidence='~/.no-mistakes/evidence/01M9FAXFK0D5KZ8YW4491RQ065';
 const repo=await readFile('llms.txt','utf8');
 const response=await request.get('/llms.txt');
 expect(response.status()).toBe(200);
 const live=await response.text();
 function normalize(text:string) {
  let section='';const entries=[];
  for(const line of text.split('\n')) {
   if(line.startsWith('## ')) section=line.slice(3);
   const match=/^- \[([^\]]+)\]\(([^)]+)\): (.+)$/.exec(line);
   if(!match) continue;
   const target=new URL(match[2], 'https://github.com/moeghashim/tensquads-ui/blob/main/').href;
   entries.push({section,title:match[1],target,description:match[3]});
  }
  return entries;
 }
 expect(normalize(live)).toEqual(normalize(repo));
 expect(normalize(live).slice(0,4).map(x=>x.title)).toEqual(['Design guide','Setup and API','Agent skill','Home']);
 await writeFile(`${evidence}/live-index.txt`,live);
 await writeFile(`${evidence}/index-contract.json`,JSON.stringify(normalize(live),null,2));
});
