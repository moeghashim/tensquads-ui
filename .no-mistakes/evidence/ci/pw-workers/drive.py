import os, subprocess, json, pathlib
out = pathlib.Path('~/.no-mistakes/evidence/01M8XS1TYX8X45XABJRWJEER2X')
out.mkdir(parents=True, exist_ok=True)
clean = dict(os.environ)
for key in ['CI','PLAYWRIGHT_WORKERS','PROBE_BASE']: clean.pop(key, None)
rows=[]
cases=[('base-local',{'PROBE_BASE':'1'},None),('local-default',{},None),('ci-default',{'CI':'1'},4),('local-override',{'PLAYWRIGHT_WORKERS':'2'},2),('ci-override',{'CI':'1','PLAYWRIGHT_WORKERS':'3'},3),('ci-blank',{'CI':'1','PLAYWRIGHT_WORKERS':'  '},4)]
for name, extra, expected in cases:
    p=subprocess.run(['pnpm','exec','playwright','test','--config=.worker-validation/probe.config.ts'],env=clean|extra,text=True,capture_output=True)
    (out/(name+'.json')).write_text(p.stdout)
    (out/(name+'.stderr.txt')).write_text(p.stderr)
    assert p.returncode==0, (name,p.stderr,p.stdout)
    data=json.loads(p.stdout)
    workers=data['config']['workers']
    if name=='base-local': baseline=workers
    if name=='local-default': expected=baseline
    if expected is not None: assert workers==expected,(name, workers, expected)
    assert data['stats']['expected']==8 and data['stats']['skipped']==0 and data['stats']['unexpected']==0 and data['stats']['flaky']==0
    rows.append({'case':name,'exit':p.returncode,'workers':workers,'completed':8,'report':name+'.json'})
for value in ['0','-1','1.5','garbage','Infinity']:
    p=subprocess.run(['pnpm','exec','playwright','test','--config=playwright.config.ts','--list'],env=clean|{'PLAYWRIGHT_WORKERS':value},text=True,capture_output=True)
    assert p.returncode!=0 and 'Invalid PLAYWRIGHT_WORKERS value:' in p.stderr,(value,p.stdout,p.stderr)
    rows.append({'invalid':value,'exit':p.returncode,'diagnostic':p.stderr.splitlines()[0]})
(out/'worker-validation.json').write_text(json.dumps(rows,indent=2)+'\n')
print(json.dumps(rows,indent=2))
