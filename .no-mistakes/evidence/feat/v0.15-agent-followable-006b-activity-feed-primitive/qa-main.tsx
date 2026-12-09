import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ActivityFeed} from '../packages/ui/dist/react/index.js';
import '../packages/ui/dist/fonts.css';
import '../packages/ui/dist/tokens/tokens.css';
import '../packages/ui/dist/styles/styles.css';
import '../packages/ui/dist/styles/base.css';
const initial = [
{id:'a', label:'Survey nearby shops with a deliberately long label that wraps on a narrow phone screen',state:'running',count:1200,countLabel:'shops'},
{id:'b',label:'Read reviews',state:'running',count:840,countLabel:'reviews'},
{id:'c',label:'Compare opening hours',state:'queued'}
];
function App(){const [steps,setSteps]=useState(initial);return <main style={{maxWidth:700,margin:'auto',padding:16}}><h1>ActivityFeed public API QA</h1><div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
<button onClick={()=>setSteps(s=>s.map(x=>({...x,count:(x.count??0)+1})))}>Tick counts</button>
<button onClick={()=>setSteps(s=>s.map(x=>x.id==='a'?{...x,state:'done'}:x))}>Complete survey</button>
<button onClick={()=>setSteps(s=>s.map(x=>({...x,state:'done'})))}>Complete all</button>
<button onClick={()=>setSteps(initial)}>Reset run</button>
<button onClick={()=>setSteps(s=>s.filter(x=>x.id!=='a'))}>Remove survey</button>
<button onClick={()=>setSteps(s=>[...s,{id:'new',label:'Already finished import',state:'done'}])}>Add finished step</button>
<button onClick={()=>setSteps([])}>Clear steps</button>
</div><ActivityFeed heading="Synthetic research run" steps={steps} /></main>};
createRoot(document.getElementById('root')!).render(<App/>);
