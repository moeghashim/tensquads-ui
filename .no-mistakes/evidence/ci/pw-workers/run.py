import json, os, pathlib, subprocess
root = pathlib.Path.cwd()
evidence = pathlib.Path('~/.no-mistakes/evidence/01M8XSWZ10M19ZVQC1MRC6ZJMY')
cases = [
 ('playwright-local-oracle',None,None,'default',None),
 ('ci-unset','1',None,'target',3),
 ('ci-empty','1','','target',3),
 ('ci-whitespace','true','  \t ','target',3),
 ('local-unset',None,None,'target','oracle'),
 ('local-empty','', '', 'target','oracle'),
 ('local-whitespace',None,'  \t ','target','oracle'),
 ('ci-override','1','2','target',2),
 ('local-override',None,'2','target',2),
 ('trimmed-override','1',' 1 ','target',1),
 ('invalid-zero','1','0','target','reject'),
 ('invalid-negative',None,'-1','target','reject'),
 ('invalid-fraction','1','1.5','target','reject'),
 ('invalid-text',None,'abc','target','reject'),
 ('invalid-infinity','1','Infinity','target','reject'),
]
summary=[]
oracle=None
for name, ci, workers, config, expected in cases:
 env=os.environ.copy()
 for key,value in [('CI',ci),('PLAYWRIGHT_WORKERS',workers)]:
  env.pop(key,None)
  if value is not None: env[key]=value
 env['MISE_TRUSTED_CONFIG_PATHS']=str(root/'mise.toml')
 env.pop('PLAYWRIGHT_JSON_OUTPUT_FILE',None)
 env.pop('PLAYWRIGHT_JSON_OUTPUT_NAME',None)
 env.pop('PLAYWRIGHT_JSON_OUTPUT_DIR',None)
 cmd=['mise','exec','--','pnpm','exec','playwright','test','--config',f'.worker-phase-probe/{config}.config.ts']
 result=subprocess.run(cmd,env=env,text=True,capture_output=True,timeout=90)
 (evidence/f'{name}.stdout').write_text(result.stdout)
 (evidence/f'{name}.stderr').write_text(result.stderr)
 row=dict(name=name,CI=ci,PLAYWRIGHT_WORKERS=workers,command=cmd,exit_code=result.returncode)
 if expected=='reject':
  row['passed']=result.returncode!=0 and 'Invalid PLAYWRIGHT_WORKERS value:' in result.stderr
  row['error']=result.stderr.strip().splitlines()[0] if result.stderr.strip() else ''
 else:
  report=json.loads(result.stdout)
  resolved=report['config']['workers']
  results=[r for suite in report['suites'] for spec in suite['specs'] for t in spec['tests'] for r in t['results']]
  indices=sorted(set(r['workerIndex'] for r in results))
  if name=='playwright-local-oracle': oracle=resolved; expected=oracle
  if expected=='oracle': expected=oracle
  row.update(resolved_workers=resolved,worker_indices=indices,executed_tasks=len(results),expected_workers=expected)
  row['passed']=result.returncode==0 and resolved==expected and len(indices)==min(expected,12) and len(results)==12 and all(r['status']=='passed' and r['retry']==0 for r in results)
 summary.append(row)
 print(json.dumps(row),flush=True)
(evidence/'worker-scenarios.json').write_text(json.dumps(summary,indent=2))
raise SystemExit(0 if all(r['passed'] for r in summary) else 1)
