import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const evidence = '~/.no-mistakes/evidence/01M8YCRN2003M8MH4KXSJDGR73';
const records = [];
function run(args, override = {}) {
  const env = { ...process.env, ...override };
  for (const key of ['SMOKE_ROUTES', 'OPENUI_COMPONENTS']) if (env[key] === undefined) delete env[key];
  const result = spawnSync('pnpm', args, {env, encoding:'utf8', maxBuffer: 25 * 1024 * 1024});
  assert.ifError(result.error);
  records.push({command:['pnpm', ...args], env:override, exit:result.status, stdout:result.stdout, stderr:result.stderr});
  return result;
}
function list(env, spec) {
 const result = run(['exec','playwright','test','--list','--reporter=json',spec], env);
 const report = JSON.parse(result.stdout);
 const tests = [];
 function walk(suite, file) {
  file = file || suite.file;
  for (const spec of suite.specs || []) tests.push({file, title: spec.title});
  for (const child of suite.suites || []) walk(child, file);
 }
 for (const suite of report.suites || []) walk(suite);
 return {result, report, tests};
}
const summary = [];
try {
 // Independent contract: explicit routes run only once on the first of eight slices;
 // absent/blank means full partition, [] means no selected routes; invalid values fail closed.
 const selection = ['/components/GoalCard','/foundations/guide'];
 const selected = list({SMOKE_ROUTES:JSON.stringify([...selection,selection[0],'/not-a-real-route'])},'e2e/locale-theme-smoke-');
 assert.equal(selected.result.status, 0);
 const smoke = selected.tests.filter(t=>t.title.startsWith('smoke '));
 assert.equal(smoke.length,2);
 for (const route of selection) assert.equal(smoke.filter(t=>t.title.startsWith(`smoke ${route} `)).length,1);
 assert.ok(smoke.every(t=>t.file.endsWith('locale-theme-smoke-1.spec.ts')));
 summary.push({case:'selected + duplicate + unknown smoke routes',registered:smoke});
 const all = list({SMOKE_ROUTES:undefined},'e2e/locale-theme-smoke-');
 assert.equal(all.result.status,0);
 const full = all.tests.filter(t=>t.title.startsWith('smoke '));
 assert.ok(full.length>selection.length);
 assert.equal(new Set(full.map(t=>t.title)).size,full.length);
 assert.equal(new Set(full.map(t=>t.file)).size,8);
 const blank = list({SMOKE_ROUTES:'   '},'e2e/locale-theme-smoke-');
 assert.equal(blank.result.status,0);
 assert.deepEqual(blank.tests,all.tests);
 const empty = list({SMOKE_ROUTES:'[]'},'e2e/locale-theme-smoke-');
 assert.equal(empty.result.status,0);
 assert.equal(empty.tests.filter(t=>t.title.startsWith('smoke ')).length,0);
 assert.ok(empty.tests.some(t=>t.title==='every parameterized file route has matching smoke URLs'));
 summary.push({case:'unset and blank full partition; [] preserves coverage guard only',fullRoutes:full.length,slices:8,empty:empty.tests});
 for (const [key,spec] of [['SMOKE_ROUTES','e2e/locale-theme-smoke-'],['OPENUI_COMPONENTS','e2e/openui/fixtures.spec.ts']]) {
   for(const value of ['[broken','[123]','{"name":"Timeline"}']) {
    const check=list({[key]:value},spec);
    assert.notEqual(check.result.status,0);
    assert.ok(check.report.errors.some(error=>error.message.includes(key)));
    assert.equal(check.tests.length,0);
    summary.push({case:`reject ${key}=${value}`,exit:check.result.status,error:check.report.errors[0].message});
   }
 }
 const { selectE2E } = await import(pathToFileURL(resolve('scripts/e2e-select.mjs')));
 for (const [files,mode] of [[['README.md'],'none'],[['unmapped.xyz'],'full'],[['packages/ui/src/react/Timeline/Timeline.openui.ts'],'selected']]) {
   const direct=selectE2E({changedFiles:files,eventName:null});
   const cli=run(['exec','node','scripts/e2e-select.mjs','--files-json',JSON.stringify(files)]);
   assert.equal(cli.status,0);
   const plan=JSON.parse(cli.stdout);
   assert.deepEqual(plan,direct);
   assert.equal(plan.mode,mode);
   if(mode==='selected') {assert.deepEqual(plan.smokeRoutes,['/components/Timeline']);assert.deepEqual(plan.openuiComponents,['Timeline']);}
   summary.push({case:`selector CLI/in-process ${mode}`,files,plan});
 }
 writeFileSync(`${evidence}/contracts-summary.json`,JSON.stringify({status:'pass',summary},null,2));
 console.log(JSON.stringify({status:'pass',summary},null,2));
} finally {
 writeFileSync(`${evidence}/contracts-transcript.json`,JSON.stringify(records,null,2));
}
