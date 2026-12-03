import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {load} from './node_modules/.pnpm/js-yaml@4.3.2/node_modules/js-yaml/index.js';
const w=load(fs.readFileSync('.github/workflows/ci.yml','utf8'));
const step=w.jobs.e2e.steps.find(s=>s.name?.startsWith('Run Playwright shard'));
const r=spawnSync(step.shell,['--noprofile','--norc','-eo','pipefail','-c',step.run.replaceAll('${{ matrix.shard }}','1')],{encoding:'utf8',env:{...process.env,PREVIEW_PORT:'5197',PREVIEW_PREBUILT:'1',PLAN_MODE:'selected',PLAN_SMOKE_ROUTES:'["/components/GoalCard","/foundations/guide"]',SHARD_FILES:'e2e/locale-theme-smoke-1.spec.ts',PLAYWRIGHT_HTML_OPEN:'never'},maxBuffer:20e6});
fs.writeFileSync('~/.no-mistakes/evidence/01M8XSFP0E9QC7JGSC8840M36G/workflow-browser.log',JSON.stringify({shell:step.shell,run:step.run,exit:r.status,stdout:r.stdout,stderr:r.stderr},null,2));
console.log(r.stdout);console.error(r.stderr);process.exit(r.status??1);
