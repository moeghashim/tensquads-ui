import {readFile,writeFile} from 'node:fs/promises';
const table=JSON.parse(await readFile('.local-validation/table-example.json','utf8'));
const program=JSON.parse(await readFile('.local-validation/program.json','utf8'));
const imports=table.slice(0,table.indexOf('const columns'));
const data=table.slice(table.indexOf('const columns'),table.indexOf('<DataTable\n'));
const element=table.slice(table.indexOf('<DataTable\n')).trim().replace(/;$/,'');
await writeFile('.local-validation/main.tsx',`
import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button} from '@tensquads/ui/react';
import {GeneratedPanel} from './GeneratedPanel';
import {agent} from './agent';
${imports}
import '../packages/ui/dist/fonts.css';
import '../packages/ui/dist/tokens/tokens.css';
import '../packages/ui/dist/styles/styles.css';
import '../packages/ui/dist/styles/base.css';
${data}
// Boundary cases required by the published DataTable contract.
rows.push({id:'missing',cells:{order:'#1043',customer:'Missing status and total'}});
rows.push({id:'nested',cells:{order:'#1044',customer:<button onClick={()=>window.nested=(window.nested||0)+1}>Open customer</button>}});
window.agent=agent;
function App(){const [selectedId,setSelectedId]=useState(null);const [saved,setSaved]=useState(0);const [deleted,setDeleted]=useState(0);
return <main style={{padding:'2rem'}}><h1>Published examples: real package consumer</h1><GeneratedPanel stream={${JSON.stringify(program)}}/><h2>Documented table shape</h2>${element}<output aria-label="Selected row">{selectedId??'none'}</output><h2>Documented agent bridge</h2><Button onClick={()=>setSaved(v=>v+1)}>Save draft</Button><Button data-agent-confirm="Deletes this synthetic record" onClick={()=>setDeleted(v=>v+1)}>Delete record</Button><output aria-label="Saved count">{saved}</output><output aria-label="Deleted count">{deleted}</output></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
`);
