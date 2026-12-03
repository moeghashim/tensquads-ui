import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {discoverSpecFiles} from './scripts/e2e-shards.mjs';
import {load} from './node_modules/.pnpm/js-yaml@4.3.2/node_modules/js-yaml/index.js';
const evidence='~/.no-mistakes/evidence/01M8XSFP0E9QC7JGSC8840M36G';
const transcript=[];
function run(args, env={}) {const r=spawnSync(process.execPath,args,{encoding:'utf8',env:{...process.env,...env},maxBuffer:20e6});transcript.push({command:['node',...args],exit:r.status,stdout:r.stdout,stderr:r.stderr});return r;}
function plan(files, extra=[]){const r=run(['scripts/e2e-select.mjs','--files-json',JSON.stringify(files),...extra]);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);}
const goal=plan(['packages/ui/src/react/GoalCard/GoalCard.md']);
assert.equal(goal.mode,'selected');assert.deepEqual(goal.smokeRoutes,['/components/GoalCard']);
for(const s of ['goal-card','component-docs','agent-docs','page-width','locale-theme-smoke-1']) assert(goal.specs.includes(`e2e/${s}.spec.ts`));
assert.equal(plan(['README.md']).mode,'none');
assert.deepEqual(plan(['e2e/button.spec.ts']).specs,['e2e/button.spec.ts']);
for(const f of ['packages/ui/src/react/Input/Input.tsx','packages/ui/src/react/Form/Form.openui.ts','packages/ui/src/react/GoalCard/GoalCard.fixture.en.txt','packages/ui/src/react/GoalCard/GoalCard.fixture.ar.txt','pnpm-lock.yaml','some/unmapped/path.ts']){const p=plan([f]);assert.equal(p.mode,'full');assert(p.specs.includes('e2e/chat-demo.spec.ts'));assert(p.specs.includes('e2e/preview.spec.ts'));assert.deepEqual(p.smokeRoutes,[]);}
assert.equal(plan(['apps/preview/src/routes/chat.tsx','apps/preview/src/server.ts']).mode,'full');
for(const event of ['push','workflow_dispatch'])assert.equal(plan(['README.md'],['--event',event]).mode,'full');
const routes=fs.readdirSync('apps/preview/src/routes').filter(f=>f.endsWith('.tsx')&&!['__root.tsx','components.$name.tsx','templates.$name.tsx'].includes(f)).map(f=>'apps/preview/src/routes/'+f);
const broad=plan([...routes,...discoverSpecFiles().filter(f=>!f.includes('locale-theme-smoke'))]);assert.equal(broad.mode,'full');assert(broad.reasons.some(r=>r.includes('exceed 50%')),broad.reasons.join());
const subsets=[['e2e/button.spec.ts','e2e/canvas-flow.spec.ts','e2e/preview.spec.ts'],[],goal.specs];
for(const subset of subsets){const shards=[];for(let i=1;i<=4;i++){const r=run(['scripts/e2e-shards.mjs','--shard',`${i}/4`,'--files-json',JSON.stringify(subset)]);assert.equal(r.status,0);shards.push(r.stdout.trim().split('\n').filter(Boolean));}assert.deepEqual(shards.flat().sort(),[...subset].sort());if(subset.length<4) assert.equal(shards.filter(s=>s.length===0).length,4-subset.length);}
const gh=evidence+'/github-output.txt';fs.writeFileSync(gh,'');const git=run(['scripts/e2e-select.mjs','--event','pull_request','--base','d43672608ce7c9137f477ff925e70a20f4a47098','--github-output',gh]);assert.equal(git.status,0);const p=JSON.parse(git.stdout);assert.equal(p.mode,'full');const outputs=Object.fromEntries(fs.readFileSync(gh,'utf8').trim().split('\n').map(l=>{const at=l.indexOf('=');return [l.slice(0,at),l.slice(at+1)];}));assert.deepEqual(JSON.parse(outputs.specs),p.specs);assert.equal(outputs.mode,p.mode);
// Parse the workflow as a declarative contract, then execute its actual shard-resolution shell body.
const workflow=load(fs.readFileSync('.github/workflows/ci.yml','utf8'));
assert.deepEqual(workflow.jobs.e2e.needs,['e2e-plan']);
const resolveStep=workflow.jobs.e2e.steps.find(s=>s.id==='shard-files');
assert.equal(workflow.jobs.e2e.steps.find(s=>s.name?.startsWith('Run Playwright shard')).shell,'bash');
for(const [mode,specs] of [['selected',['e2e/button.spec.ts']],['selected',[]],['full',[]]])for(const shard of [1,4]){const out=evidence+`/shard-${mode}-${specs.length}-${shard}.txt`;fs.writeFileSync(out,'');const shell=resolveStep.run.replaceAll('${{ matrix.shard }}',String(shard));const r=spawnSync('sh',['-e','-c',shell],{encoding:'utf8',env:{...process.env,PLAN_MODE:mode,PLAN_SPECS:JSON.stringify(specs),GITHUB_OUTPUT:out}});const emitted=fs.readFileSync(out,'utf8');transcript.push({workflowStep:resolveStep.name,mode,shard,specs,exit:r.status,stdout:r.stdout,stderr:r.stderr,githubOutput:emitted});assert.equal(r.status,0,r.stderr);assert(emitted.includes('has_files='));if(mode==='selected')assert(emitted.includes(`has_files=${specs.length&&shard===1?'true':'false'}`));}
const smokeFiles=Array.from({length:8},(_,i)=>`e2e/locale-theme-smoke-${i+1}.spec.ts`);
function listedRoutes(env){const r=run(['node_modules/@playwright/test/cli.js','test','--list','--reporter=json',...smokeFiles],env);assert.equal(r.status,0,r.stderr);const json=JSON.parse(r.stdout);const titles=[];function visit(s){for(const t of s.specs??[])titles.push(t.title);for(const c of s.suites??[])visit(c);}visit(json);return titles.filter(t=>t.startsWith('smoke ')).map(t=>t.split(' ')[1]);}
assert.deepEqual(listedRoutes({SMOKE_ROUTES:'["/components/GoalCard","/foundations/guide"]'}).sort(),['/components/GoalCard','/foundations/guide']);
const allRoutes=listedRoutes({SMOKE_ROUTES:''});assert(allRoutes.length>100);assert.equal(new Set(allRoutes).size,allRoutes.length);
const invalid=run(['node_modules/@playwright/test/cli.js','test','--list','--reporter=json',smokeFiles[0]],{SMOKE_ROUTES:'{"route":"/chat"}'});assert.notEqual(invalid.status,0);assert((invalid.stdout+invalid.stderr).includes('SMOKE_ROUTES must be a JSON array'));
fs.writeFileSync(evidence+'/cli-transcript.json',JSON.stringify(transcript,null,2));
console.log('Executed planner CLI, fallback and duration guards, selected shard CLI, git-base output contract, and workflow shard shell; all assertions passed.');
