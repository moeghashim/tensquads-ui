import hashlib, json, pathlib, re, shutil, subprocess, tempfile
root = pathlib.Path.cwd()
evidence = pathlib.Path('~/.no-mistakes/evidence/01M9JF2RZJGK5EQ62VF3SGBC0C')
sandbox = pathlib.Path(tempfile.mkdtemp(prefix='.docs-live-', dir=root))
log = []
# Independent text-output contract: the author's React/OpenUI distinction, D54,
# and the component APIs documented in the public README. No UI behavior is inferred.
required = {
 'Field': ['form field', 'other controls', 'text input in OpenUI'],
 'Form': ['native form', 'FieldSet', 'chat action in OpenUI'],
 'Menu': ['radio', 'checkbox', 'submenus', 'six serializable actions in OpenUI'],
 'RecordTable': ['editable', 'inline editing', 'filters', 'selection', 'agent column', 'read-only in OpenUI'],
 'SplitButton': ['secondary actions', 'six options in OpenUI'],
 'StarterCards': ['onSelect', 'chosen prompt', 'chat action turn in OpenUI'],
 'Suggestions': ['onSelect', 'chosen prompt', 'chat action turn in OpenUI'],
}
def run_docs(label):
    result = subprocess.run(['pnpm', 'run', 'docs'], cwd=sandbox, text=True, capture_output=True)
    log.append(f'{label}: pnpm run docs — exit {result.returncode}\n{result.stdout}{result.stderr}')
    assert result.returncode == 0, log[-1]
def rows(text):
    return {m[1]:m[2] for m in re.finditer(r'^\| \[([^]]+)\]\([^\n]+?\) \| (.*?) \| \[open\]', text, re.M)}
try:
    archive = subprocess.Popen(['git', 'archive', '713d3c2859e842bc4a595fa84e106461148771e6'], stdout=subprocess.PIPE)
    unpack = subprocess.run(['tar','-x','-C',str(sandbox)], stdin=archive.stdout, capture_output=True)
    archive.stdout.close()
    assert archive.wait() == 0 and unpack.returncode == 0
    owned = ['README.md','llms.txt','packages/ui/src/icons/Icon.md']
    before = {p:(sandbox/p).read_bytes() for p in owned}
    run_docs('Normal generation')
    generated = (sandbox/'README.md').read_text()
    result_rows = rows(generated)
    for name, clauses in required.items():
        assert name in result_rows, name
        for clause in clauses:
            assert clause in result_rows[name], (name, clause, result_rows[name])
    assert all((sandbox/p).read_bytes()==before[p] for p in owned), 'Initial generation changed committed public output'
    (evidence/'generated-README.md').write_text(generated)
    (evidence/'generated-component-rows.md').write_text('| Component | Generated description |\n|---|---|\n'+'\n'.join(f'| {n} | {result_rows[n]} |' for n in required)+'\n')
    log.append('Generated public README rows:\n'+'\n'.join(f'{n}: {result_rows[n]}' for n in required))
    # Actively replace every corrected row with a wrong narrower description.
    lines = generated.splitlines(keepends=True)
    injected = 0
    for i,line in enumerate(lines):
        if any(line.startswith(f'| [{n}](') for n in required):
            parts = line.split(' | ')
            parts[1] = 'STALE: streamed-only control; React capabilities omitted.'
            lines[i] = ' | '.join(parts)
            injected += 1
    assert injected == len(required)
    (sandbox/'README.md').write_text(''.join(lines))
    run_docs('Repair deliberately stale rows')
    assert (sandbox/'README.md').read_text()==generated, 'Regeneration did not restore README'
    run_docs('Repeat generation')
    assert all((sandbox/p).read_bytes()==before[p] for p in owned), 'Repeated generation changed other public output'
    log.append('Seven deliberately stale generated descriptions were restored. README prose outside the table, llms.txt and Icon.md remained byte-identical; repeat generation was idempotent.')
    (evidence/'docs-cli-transcript.txt').write_text('\n\n'.join(log)+'\n')
    print('\n\n'.join(log))
finally:
    shutil.rmtree(sandbox)
