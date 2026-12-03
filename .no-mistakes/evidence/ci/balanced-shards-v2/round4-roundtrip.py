import pathlib, subprocess,json,os
root=pathlib.Path.cwd();ev=pathlib.Path('~/.no-mistakes/evidence/01M8XKMR6QF7D23G4J87BZ0EPN');tmp=root/'.local-test-round4/measured';(tmp/'e2e').mkdir(parents=True)
env=os.environ.copy();env['MISE_TRUSTED_CONFIG_PATHS']=str(root/'mise.toml'); transcript=[]
def run(args):
 p=subprocess.run(['mise','exec','--',*args],env=env,capture_output=True,text=True,timeout=60)
 transcript.append(dict(command=args,exit=p.returncode,stdout=p.stdout,stderr=p.stderr));assert p.returncode==0,transcript[-1];return p.stdout
out=tmp/'e2e/durations.json'
run(['pnpm','run','e2e:durations','--',str(ev/'round4-playwright-report.json'),'--run-id','round4-local-browser','--date','2026-12-03','--out',str(out)])
report=json.loads((ev/'round4-playwright-report.json').read_text());payload=json.loads(out.read_text());expected={}
def walk(suite):
 for spec in suite.get('specs',[]):
  name='e2e/'+spec['file'];expected[name]=expected.get(name,0)+sum(r['duration'] for t in spec['tests'] for r in t['results'])
 for child in suite.get('suites',[]):walk(child)
for suite in report['suites']:walk(suite)
assert payload['durations']=={k:round(v/1000,2) for k,v in expected.items()}
assert len(expected)==3
for f in expected:(tmp/f).write_text('// measured real spec CLI input\n')
partitions=[]
for k in [1,2]:
 selected=run(['node','scripts/e2e-shards.mjs','--root',str(tmp),'--shard',f'{k}/2']).splitlines();partitions.extend(selected)
 listing=json.loads(run(['pnpm','exec','playwright','test',*selected,'--list','--reporter=json']))
 actual=set()
 def visit(suite):
  for spec in suite.get('specs',[]):actual.add('e2e/'+spec['file'])
  for child in suite.get('suites',[]):visit(child)
 for suite in listing['suites']:visit(suite)
 assert actual==set(selected),(actual,selected)
assert sorted(partitions)==sorted(expected)
(ev/'round4-measured-durations.json').write_text(out.read_text())
(ev/'round4-report-roundtrip.json').write_text(json.dumps(dict(oracle='Sum actual Playwright result.duration milliseconds for each spec; convert to seconds with 2 decimals. Real Playwright discovery must select exactly the CLI files.',expected_ms=expected,transcript=transcript),indent=2))
print(json.dumps(payload,indent=2));print('Actual Playwright JSON converted and shard outputs consumed by real Playwright discovery; exit 0')
