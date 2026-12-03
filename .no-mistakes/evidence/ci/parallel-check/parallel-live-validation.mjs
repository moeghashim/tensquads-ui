import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, mkdirSync, chmodSync } from 'node:fs';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
const root = process.cwd();
const evidence = '~/.no-mistakes/evidence/01M8XBJ2WKK3A69JRCBMX10FEA';
const runner = resolve('scripts/run-parallel.mjs');
const fixture = mkdtempSync(resolve('.parallel-live-'));
const records = [];
function pkg(dir,scripts) { writeFileSync(join(dir,'package.json'),JSON.stringify({private:true,scripts})); }
function run(name,args,cwd=fixture,extraEnv={}) {
 const r=spawnSync(process.execPath,[runner,...args],{cwd,encoding:'utf8',env:{...process.env,...extraEnv}});
 const record={name,command:`node scripts/run-parallel.mjs ${args.join(' ')}`,cwd:cwd.replace(root,'<worktree>'),exit:r.status,signal:r.signal,stdout:r.stdout,stderr:r.stderr};
 records.push(record);
 assert.equal(r.error,undefined);
 return r;
}
try {
 // Neither child can finish until the other child has started: sequential execution fails this rendezvous.
 writeFileSync(join(fixture,'rendezvous.cjs'),`const fs=require('node:fs'); const [self,peer]=process.argv.slice(2); fs.appendFileSync('events.jsonl',JSON.stringify({self,event:'start'})+'\\n'); fs.writeFileSync(self+'.started','yes'); let polls=0; const tick=setInterval(()=>{ if(fs.existsSync(peer+'.started')){clearInterval(tick);fs.appendFileSync('events.jsonl',JSON.stringify({self,event:'finish'})+'\\n');console.log(self+' observed '+peer+' running');}else if(++polls===500){clearInterval(tick);console.error('peer did not start');process.exitCode=9;}},10);`);
 pkg(fixture,{alpha:'node rendezvous.cjs alpha beta',beta:'node rendezvous.cjs beta alpha'});
 let r=run('Concurrent passing scripts rendezvous',['alpha','beta']);
 assert.equal(r.status,0); assert.match(r.stdout,/PASS alpha/); assert.match(r.stdout,/PASS beta/);
 const events=readFileSync(join(fixture,'events.jsonl'),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
 assert.equal(events.length,4); assert.equal(events[0].event,'start');assert.equal(events[1].event,'start');
 records.at(-1).events=events;
 writeFileSync(join(fixture,'fail.cjs'),`require('node:fs').writeFileSync('failure.done','yes'); console.log('failure stdout'); console.error('failure stderr'); process.exit(7);`);
 writeFileSync(join(fixture,'finish.cjs'),`const fs=require('node:fs');let n=0;const id=setInterval(()=>{if(fs.existsSync('failure.done')){clearInterval(id); fs.writeFileSync('sibling.done','completed after failure');console.log('sibling completed');} else if(++n===500){clearInterval(id);process.exitCode=8;}},10);`);
 pkg(fixture,{failure:'node fail.cjs',sibling:'node finish.cjs'});
 r=run('Failing child preserves sibling completion and diagnostics',['failure','sibling'],fixture,{GITHUB_ACTIONS:'true'});
 assert.equal(r.status,7);assert.equal(readFileSync(join(fixture,'sibling.done'),'utf8'),'completed after failure');
 assert.match(r.stderr,/\[failure\] failure stdout/);assert.match(r.stderr,/\[failure\] failure stderr/);assert.match(r.stdout,/PASS sibling/);
 records.at(-1).persistedSibling=readFileSync(join(fixture,'sibling.done'),'utf8');
 r=run('Unknown script rejected',['missing']);assert.notEqual(r.status,0);assert.match(r.stderr,/Unknown package.json script/);
 r=run('Empty invocation rejected',[]);assert.notEqual(r.status,0);assert.match(r.stderr,/requires at least one task/);
 const nested=join(fixture,'workspace');mkdirSync(nested);mkdirSync(join(fixture,'node_modules','.bin'),{recursive:true});
 const bin=join(fixture,'node_modules','.bin','local-check');writeFileSync(bin,'#!/bin/sh\nprintf "workspace local binary executed\\n"\n');chmodSync(bin,0o755);
 pkg(nested,{leaf:'local-check',nested:`node ${JSON.stringify(runner)} leaf`});
 r=run('Nested runner resolves ancestor workspace binaries',['leaf','nested'],nested);assert.equal(r.status,0);assert.match(r.stdout,/PASS leaf/);assert.match(r.stdout,/PASS nested/);
 console.log(JSON.stringify({oracle:'Author intent: concurrent checks; no skipped siblings; nonzero failures; existing workspace entry points. Rendezvous side effects independently distinguish parallel from sequential execution.',records},null,2));
} finally {
 writeFileSync(join(evidence,'parallel-cli-transcript.json'),JSON.stringify(records,null,2)+'\n');
 rmSync(fixture,{recursive:true,force:true});
}
