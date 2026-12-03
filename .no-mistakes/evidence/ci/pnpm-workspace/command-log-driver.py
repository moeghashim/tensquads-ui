import os,subprocess,sys,time,pathlib
label=sys.argv[1];cmd=sys.argv[2:]; root=pathlib.Path.cwd()
env=dict(os.environ,MISE_TRUSTED_CONFIG_PATHS=str(root/'mise.toml'),TMPDIR=str(root/'.test-pnpm/tmp'),npm_config_cache=str(root/'.test-pnpm/npm-cache'),PREVIEW_PORT='5198',WRANGLER_SEND_METRICS='false')
out=pathlib.Path('~/.no-mistakes/evidence/01M8X8FCK2H7ZEV0TM82FCFR2P')/(label+'.log')
t=time.monotonic()
with out.open('w') as f:
 f.write('Command: '+repr(cmd)+'\n');f.flush()
 p=subprocess.Popen(cmd,env=env,stdout=f,stderr=subprocess.STDOUT)
 code=p.wait();f.write(f'\nExit: {code}; elapsed: {time.monotonic()-t:.1f}s\n')
print(out.read_text()[-6500:]);sys.exit(code)
