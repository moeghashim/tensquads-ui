import json, subprocess, pathlib
root=pathlib.Path.cwd(); tmp=root/'.local-test-round4'; ev=pathlib.Path('~/.no-mistakes/evidence/01M8XKMR6QF7D23G4J87BZ0EPN'); rows=[]
def run(args,expected=0):
 p=subprocess.run(['mise','exec','--','node',*args],capture_output=True,text=True)
 rows.append(dict(command=['node',*args],exit=p.returncode,stdout=p.stdout,stderr=p.stderr)); assert p.returncode==expected,rows[-1]; return p.stdout.splitlines()
def fixture(name,weights,extra=[]):
 d=tmp/name; (d/'e2e').mkdir(parents=True)
 for f in [*weights,*extra]:
  p=d/f;p.parent.mkdir(parents=True,exist_ok=True);p.write_text('// disposable CLI input\n')
 (d/'e2e/durations.json').write_text(json.dumps(dict(durations=weights)))
 return d
def shards(d,n):return [run(['scripts/e2e-shards.mjs','--root',str(d),'--shard',f'{k}/{n}']) for k in range(1,n+1)]
w={f'e2e/{k}.spec.ts':v for k,v in zip('abcde',[5,4,3,3,2])}; d=fixture('lpt',w)
a=shards(d,2); assert a==[['e2e/a.spec.ts','e2e/d.spec.ts'],['e2e/b.spec.ts','e2e/c.spec.ts','e2e/e.spec.ts']];assert shards(d,2)==a
w={'e2e/heavy.spec.ts':10,'e2e/medium.spec.ts':6,'e2e/light.spec.ts':2}; d=fixture('median',w,['e2e/nested/new.spec.ts']);assert shards(d,2)==[['e2e/heavy.spec.ts','e2e/light.spec.ts'],['e2e/medium.spec.ts','e2e/nested/new.spec.ts']]
d=fixture('fallback',{f'e2e/{k}.spec.ts':1 for k in 'abcde'})
for mode in ['missing','empty','empty-map']:
 p=d/'e2e/durations.json'
 if mode=='missing':p.unlink()
 else:p.write_text('' if mode=='empty' else '{"durations":{}}')
 a=shards(d,2);assert sorted(sum(a,[]))==[f'e2e/{k}.spec.ts' for k in 'abcde'];assert sorted(map(len,a))==[2,3]
for args in [[],['--shard','0/4'],['--shard','5/4'],['--shard','abc'],['--shard'],['--unknown']]:run(['scripts/e2e-shards.mjs',*args],1)
# Partition actual repository specs across the CI's four shards. Independent oracle: filesystem membership.
all_specs=sorted(str(p.relative_to(root)) for p in (root/'e2e').rglob('*.spec.ts'))
a=shards(root,4);assert sorted(sum(a,[]))==all_specs; assert len(set(sum(a,[])))==len(all_specs)
(ev/'round4-cli-transcript.json').write_text(json.dumps(dict(oracle='Hand-worked 5,4,3,3,2 LPT allocation; median(10,6,2)=6; exact filesystem membership',results=rows),indent=2))
print(json.dumps(dict(worked_example=a,repository_specs=len(all_specs),result='all CLI scenarios passed')))
