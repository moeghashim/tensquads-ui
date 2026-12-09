import os, pathlib, subprocess, json, time
root=pathlib.Path.cwd(); copy=root/'.gate-live'; evidence=pathlib.Path('~/.no-mistakes/evidence/01M9CP3X807RJ9JSTYRKD7RXJX/round2')
env=os.environ.copy(); env['npm_config_manage_package_manager_versions']='false'; env.pop('CI',None)
# Force git's repository identity and hooks to stay local and synthetic.
for k in list(env):
 if k.startswith('GIT_'): env.pop(k)
env.update(GIT_CONFIG_NOSYSTEM='1',GIT_CONFIG_GLOBAL='/dev/null',GIT_AUTHOR_NAME='Gate Test',GIT_AUTHOR_EMAIL='gate-test@example.invalid',GIT_COMMITTER_NAME='Gate Test',GIT_COMMITTER_EMAIL='gate-test@example.invalid')
def run(args,cwd=copy,expect=0,log=None,extra=None,timeout=60):
 e=env.copy(); e.update(extra or {})
 p=subprocess.run(args,cwd=cwd,env=e,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=timeout)
 text='$ '+' '.join(args)+'\n'+p.stdout+'\nEXIT '+str(p.returncode)+'\n'
 if log: (evidence/log).write_text(text)
 print(text if log else '$ '+' '.join(args)+' => '+str(p.returncode),flush=True)
 assert p.returncode==expect,text
 return p.stdout

def git(*args): return run(['git','-c','commit.gpgsign=false','-c','core.hooksPath=/dev/null',*args])
def commit(message): git('add','-A'); git('commit','-qm',message)
def gate(name,expect=0,extra=None): return run(['pnpm','run','e2e:gate'],expect=expect,log=name+'.log',extra=extra)
# Local isolated Git repo, not a worktree or another checkout of operator data.
git('init','-q','-b','main'); commit('Synthetic baseline')
(copy/'README.md').write_text((copy/'README.md').read_text()+'\nSynthetic earlier milestone.\n'); commit('Earlier milestone'); git('branch','v0.13-live')
git('checkout','-qb','feat/live'); (copy/'README.md').write_text((copy/'README.md').read_text()+'\nSynthetic docs change.\n'); commit('Docs change')
out=gate('docs-none'); assert 'base: v0.13-live ' in out and 'mode: none' in out and 'skipping Playwright' in out
# All actual probes are Playwright specs; the source catalog and selector remain real.
# Replace spec bodies only in this disposable copy to assert the subprocess environment.
for f in (copy/'e2e').rglob('*.spec.ts'):
 f.write_text('import {test,expect} from "@playwright/test";\n test("synthetic child validates gate filters",()=>{\nconsole.log("EXECUTED_SPEC",'+json.dumps(str(f.relative_to(copy)))+');\n expect(process.env.SMOKE_ROUTES).toBe(Buffer.from(\'WyIvY29tcG9uZW50cy9UaW1lbGluZSJd\',\'base64\').toString());\n expect(process.env.E2E_ROUTES).toBe(Buffer.from(\'WyIvY29tcG9uZW50cy9UaW1lbGluZSJd\',\'base64\').toString());\n expect(process.env.OPENUI_COMPONENTS).toBe(\'["Timeline"]\');\n});\n')
(copy/'playwright.config.ts').write_text('import {defineConfig} from "@playwright/test"; export default defineConfig({testDir:"./e2e",workers:1,reporter:"line"});\n')
# Commit synthetic runner/catalog as a new base, keeping main older.
commit('Install synthetic executable child specs'); git('branch','-f','v0.13-live','HEAD')
p=copy/'packages/ui/src/react/Timeline/Timeline.fixture.en.txt'; p.write_text(p.read_text()+'\n'); commit('Timeline fixture change')
plan=json.loads(run(['node','scripts/e2e-select.mjs','--event','pull_request','--base','v0.13-live']))
(evidence/'selected-ci-plan.json').write_text(json.dumps(plan,indent=2))
assert plan['mode']=='selected' and plan['smokeRoutes']==['/components/Timeline'] and plan['openuiComponents']==['Timeline']
out=gate('selected-real-playwright',extra={'SMOKE_ROUTES':'["STALE"]','E2E_ROUTES':'["STALE"]','OPENUI_COMPONENTS':'["STALE"]'})
executed=[x.split('EXECUTED_SPEC ',1)[1].strip() for x in out.splitlines() if 'EXECUTED_SPEC ' in x]
assert sorted(executed)==sorted(plan['specs']),(executed,plan['specs'])
# Dry run must not execute synthetic children.
out=run(['pnpm','run','e2e:gate','--dry-run'],log='dry-run.log'); assert 'EXECUTED_SPEC' not in out and 'mode: selected' in out
# Failure propagates through actual Playwright and gate.
p=copy/plan['specs'][0]; p.write_text(p.read_text().replace('test("synthetic','test("synthetic').replace('console.log(', 'expect(false).toBe(true); console.log('))
gate('child-failure-propagated',expect=1)
# A tiny two-spec sandbox is the full suite for the remaining fallback scenarios.
import shutil
shutil.rmtree(copy/'e2e'); (copy/'e2e').mkdir()
for name in ['a','b']:
 (copy/'e2e'/f'{name}.spec.ts').write_text('import {test,expect} from "@playwright/test"; test("sandbox '+name+'",()=>{console.log("SANDBOX '+name+'"); for(const key of ["SMOKE_ROUTES","E2E_ROUTES","OPENUI_COMPONENTS"]) expect(process.env[key]).toBeUndefined();});')
commit('Two-spec synthetic sandbox'); git('branch','-f','v0.13-live','HEAD')
p=copy/'package.json'; data=json.loads(p.read_text()); data['description']='Synthetic shared-code modification'; p.write_text(json.dumps(data,indent=2)); commit('Shared change')
out=gate('shared-full',extra={'SMOKE_ROUTES':'["STALE"]','E2E_ROUTES':'["STALE"]','OPENUI_COMPONENTS':'["STALE"]'}); assert 'mode: full' in out and 'SANDBOX a' in out and 'SANDBOX b' in out
# main nearest: move it to current baseline; a docs child should skip.
git('branch','-f','main','HEAD'); (copy/'README.md').write_text((copy/'README.md').read_text()+'\nMain-nearest docs.\n'); commit('Main-nearest docs')
out=gate('main-nearest'); assert 'base: main ' in out and 'mode: none' in out
# Selector failure induced by a missing data dependency, not a fake selector.
p=copy/'e2e/durations.json'; # deleting script dependency works regardless of optional durations behavior
(copy/'scripts/e2e-select.mjs').rename(copy/'scripts/e2e-select.unavailable')
out=gate('unavailable-plan-full',extra={'OPENUI_COMPONENTS':'["STALE"]'}); assert 'plan: unavailable' in out and 'mode: full' in out and 'SANDBOX b' in out
(copy/'scripts/e2e-select.unavailable').rename(copy/'scripts/e2e-select.mjs')
git('branch','-D','main','v0.13-live')
out=gate('no-base-full',extra={'E2E_ROUTES':'["STALE"]'}); assert 'base: none found' in out and 'mode: full' in out and 'SANDBOX b' in out
# Load the real reporter configuration, changing only test inputs/server isolation.
(copy/'playwright.config.ts').write_bytes((root/'playwright.config.ts').read_bytes())
(copy/'report-probe.config.ts').write_text('import config from "./playwright.config"; import {defineConfig} from "@playwright/test"; export default defineConfig({...config,webServer:undefined,testDir:"./report-probe",workers:1});')
(copy/'report-probe').mkdir(); (copy/'report-probe/fail.spec.ts').write_text('import {test,expect} from "@playwright/test"; test("intentional local failure exits without serving HTML",()=>{expect("actual").toBe("expected");});')
start=time.monotonic()
out=run(['pnpm','exec','playwright','test','--config','report-probe.config.ts'],expect=1,log='report-failure-exit.log',extra={'PLAYWRIGHT_HTML_OUTPUT_DIR':str(evidence/'failure-html-report')},timeout=30)
assert 'Serving HTML report' not in out
(evidence/'report-elapsed.json').write_text(json.dumps({'exit':1,'elapsedSeconds':round(time.monotonic()-start,3),'serverStarted':False},indent=2))
print('ALL LIVE SCENARIOS COMPLETED',flush=True)
