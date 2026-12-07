import { readFile, writeFile, mkdir, cp, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const root = process.cwd();
const evidence = '~/.no-mistakes/evidence/01M985CSNHJXTJG5WY9WPQG6VT';
const sandbox = resolve('.local-brand-test/consumer');
const upstream = resolve('.local-brand-test/upstream');
const sha = '4af36e323e838782146291f75712404a0e57db06';
const transcript = [];
function run(args, expected=0) {
 const r = spawnSync('pnpm', args, { cwd:sandbox, encoding:'utf8', timeout:180000 });
 transcript.push({ command:'pnpm '+args.join(' '), exit:r.status, stdout:r.stdout, stderr:r.stderr });
 assert.equal(r.status,expected, r.stderr || r.error?.message); return r;
}
const hash = b => createHash('sha256').update(b).digest('hex');
await mkdir(join(sandbox,'scripts'), {recursive:true});
await cp('scripts/sync-design.mjs', join(sandbox,'scripts/sync-design.mjs'));
await cp('scripts/design-check.mjs', join(sandbox,'scripts/design-check.mjs'));
await cp('package.json', join(sandbox,'package.json'));
const base = JSON.parse(spawnSync('git',['show','0c91cf6ba0cefbd9545640939dae1c7c2231353c:design/MANIFEST.json'],{encoding:'utf8'}).stdout);
async function checkOutput() {
 const manifest = JSON.parse(await readFile(join(sandbox,'design/MANIFEST.json')));
 assert.equal(manifest.commit,sha);
 const paths = Object.keys(manifest.files);
 for(const path of paths) {
  const source = path==='tokens.json'?'agent-ui/tokens.json':path==='ATTRIBUTION.md'?'README.md':path;
  const actual = await readFile(join(sandbox,'design',path));
  assert.deepEqual(actual,await readFile(join(upstream,source)),path);
  assert.equal(hash(actual),manifest.files[path],path);
  assert.deepEqual(actual,await readFile(join(root,'design',path)), 'committed output '+path);
 }
 const logoNames=['app-icon.svg','app-icon-512.png','apple-touch-icon.png','favicon-16.png','favicon-32.png','favicon.svg','logo-512.png','logo-dark-512.png','logo-dark.svg','logo-mono.svg','logo-mono-reversed.svg','logo.svg','wordmark.svg','wordmark-dark.svg','wordmark-mono.svg','wordmark-mono-reversed.svg'];
 assert.deepEqual(paths.filter(p=>p.startsWith('logo/')).sort(),logoNames.map(p=>'logo/'+p).sort());
 const names=['alexandria','angkor','delphi','giza','greenwich','kyoto','machu','petra','pisa','rio','sydney','venice','zurich'];
 assert.deepEqual(paths.filter(p=>p.startsWith('mascots/portraits/')).sort(),names.flatMap(n=>[320,640].map(w=>`mascots/portraits/web/${n}-${w}.webp`)).sort());
 assert(!paths.some(p=>p.startsWith('logo/source/')|| /^mascots\/(png|jpeg|cards)\//.test(p)||p.startsWith('previews/')||p.startsWith('screens/inventory/')));
 const preserved=Object.entries(base.files).filter(([p])=>p==='tokens.json'||p.startsWith('agent-ui/')||/^mascots\/(svg|states|avatars)\//.test(p));
 for (const [p,digest] of preserved) assert.equal(manifest.files[p],digest,'preserved '+p);
 run(['run','design:check']);
 return { files:paths.length, logos:logoNames.length, portraits:26, preserved:preserved.length, manifest };
}
try {
 run(['run','design:sync','--',sha]);
 const explicit=await checkOutput();
 transcript.push({scenario:'explicit full SHA', result:'pass', upstreamByteComparison:explicit.files,logos:explicit.logos,portraits:explicit.portraits,preserved:explicit.preserved});
 run(['run','design:sync']);
 const defaults=await checkOutput();
 assert.deepEqual(defaults.manifest,explicit.manifest);
 transcript.push({scenario:'default pinned sync',result:'pass',commit:sha});
 const before=await readFile(join(sandbox,'design/MANIFEST.json'));
 run(['run','design:sync','--','4af36e3'],1);
 assert.deepEqual(await readFile(join(sandbox,'design/MANIFEST.json')),before);
 run(['run','design:sync','--','0000000000000000000000000000000000000000'],1);
 assert.deepEqual(await readFile(join(sandbox,'design/MANIFEST.json')),before);
 await checkOutput();
 assert.deepEqual((await readdir(sandbox)).filter(n=>n.startsWith('.design-sync-')),[]);
 transcript.push({scenario:'invalid and unavailable commits preserve all output and clean staging',result:'pass'});
} finally { await writeFile(join(evidence,'sync-cli.json'),JSON.stringify(transcript,null,2)); }
console.log(JSON.stringify(transcript.filter(x=>x.scenario),null,2));
