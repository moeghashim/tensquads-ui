import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const evidence='~/.no-mistakes/evidence/01M8XW5APMRNBTT4AET60XYCK7';
const results=[];
function plan(files,extra=[]){const t=performance.now();const p=JSON.parse(execFileSync(process.execPath,['scripts/e2e-select.mjs','--files-json',JSON.stringify(files),...extra],{encoding:'utf8'}));results.push({files,extra,milliseconds:performance.now()-t,plan:p});return p;}
for(const suffix of ['openui.ts','fixture.en.txt','fixture.ar.txt']){
 let p=plan([`packages/ui/src/react/Timeline/Timeline.${suffix}`]);assert.equal(p.mode,'selected');assert.deepEqual(p.openuiComponents,['Timeline']);assert.deepEqual(p.smokeRoutes,['/components/Timeline']);assert(p.specs.includes('e2e/openui/fixtures.spec.ts'));
 p=plan([`packages/ui/src/react/Button/Button.${suffix}`]);assert.equal(p.mode,'selected');assert(p.smokeRoutes.includes('/components'));assert(p.smokeRoutes.includes('/components/Button'));assert(p.openuiComponents.includes('Button'));
}
let p=plan(['packages/ui/src/react/Form/Form.openui.ts']);assert(p.smokeRoutes.includes('/chat'));assert(p.specs.includes('e2e/chat-demo.spec.ts'));assert.deepEqual(p.openuiComponents,['Form']);
p=plan(['packages/ui/src/react/Timeline/Timeline.tsx']);assert.equal(p.mode,'selected');assert.deepEqual(p.smokeRoutes,['/','/components','/components/Timeline','/templates/team-board']);
p=plan(['templates/team-board/TeamBoard.tsx']);assert.equal(p.mode,'selected');assert.deepEqual(p.smokeRoutes,['/templates/team-board']);
for(const files of [['apps/preview/src/routes/chat.tsx','apps/preview/src/server.ts'],['some/unknown.ts'],['packages/ui/src/openui/library.ts']])assert.equal(plan(files).mode,'full');
p=plan(['README.md']);assert.equal(p.mode,'none');assert.equal(p.shardCount,0);assert.deepEqual(p.shards,[]);
for(const event of ['push','workflow_dispatch']){p=plan(['README.md'],['--event',event]);assert.equal(p.mode,'full');assert.equal(p.shardCount,4);assert(p.specs.length>50);}
for(const files of [['e2e/button.spec.ts'],['e2e/canvas-flow.spec.ts','e2e/preview.spec.ts']]){
 p=plan(files);assert.equal(p.shardCount,files.length);const assigned=[];for(const i of p.shards){const stdout=execFileSync(process.execPath,['scripts/e2e-shards.mjs','--shard',`${i}/${p.shardCount}`,'--files-json',JSON.stringify(p.specs)],{encoding:'utf8'});const shard=stdout.trim().split('\n').filter(Boolean);assert(shard.length>0);assigned.push({i,files:shard});}assert.deepEqual(assigned.flatMap(s=>s.files).sort(),files.toSorted());results.push({assigned});
}
p=JSON.parse(execFileSync(process.execPath,['scripts/e2e-select.mjs','--base','d43672608ce7c9137f477ff925e70a20f4a47098','--github-output',`${evidence}/github-output.txt`],{encoding:'utf8'}));assert.equal(p.mode,'full');results.push({gitDiffPlan:p});
writeFileSync(`${evidence}/live-planner-transcript.json`,JSON.stringify(results,null,2));console.log('Real planner and shard CLI contracts passed. Outputs saved.');
