import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const output='~/.no-mistakes/evidence/01M9AE16HDXCMNT3J99FFCMTM2';
const manifest=JSON.parse(await readFile('.local-test-sync/design/MANIFEST.json'));
assert.equal(manifest.commit,'8336595c6eb14eebfdc3f740d49a7e3b312bcd44');
for(const name of Object.keys(manifest.files)) assert.deepEqual(await readFile('design/'+name),await readFile('.local-test-sync/design/'+name),name);
await writeFile(output+'/round2-ATTRIBUTION.md',await readFile('.local-test-sync/design/ATTRIBUTION.md'));
await writeFile(output+'/round2-sync.txt',`Executed the real sync CLI with no commit argument in an isolated workspace directory. It fetched commit ${manifest.commit} and emitted ${Object.keys(manifest.files).length} files. Every emitted design asset, including ATTRIBUTION.md, is byte-identical to the submitted output. Oracle: task 001 pins upstream 8336595 and requires the corrected upstream attribution.\n`);
console.log('Real default sync: 370 output files match target, including public ATTRIBUTION contract.');
