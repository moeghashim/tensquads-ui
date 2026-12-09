import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { RecordTable } from '../../packages/ui/src/react/RecordTable/RecordTable.tsx';
import '../../packages/ui/src/fonts.css';
import '../../packages/ui/src/tokens/tokens.css';
import '../../packages/ui/src/styles/styles.css';
const params = new URLSearchParams(location.search);
const mode = params.get('mode') || 'controlled';
const rtl = params.get('dir') === 'rtl';
document.documentElement.dir = rtl ? 'rtl' : 'ltr';
document.documentElement.lang = rtl ? 'ar' : 'en';
document.documentElement.dataset.theme = params.get('theme') || 'light';
const columns = [{id:'name',header:'Product',type:'text',accessor:(r:any)=>r.name},{id:'price',header:'Price',type:'number',accessor:(r:any)=>r.price}];
const data = [{id:'one',name:'Demo oud',price:120},{id:'two',name:'Demo rose',price:80}];
function App(){
 const [density,setDensity] = useState<'comfortable'|'compact'>('comfortable');
 const [events,setEvents] = useState<string[]>([]);
 const change = (next:any)=>{setDensity(next);setEvents(prev=>[...prev,next]);};
 const picker = <RecordTable.ColumnsButton columns={columns as any} locale={rtl?'ar':'en'} {...(mode==='controlled'?{density,onDensityChange:change}:mode==='uncontrolled'?{defaultDensity:'comfortable',onDensityChange:change}:{})}/>;
 return <main style={{padding:24,maxWidth:800}}><h1>RecordTable density: {mode}</h1><p>Synthetic products; actual library components.</p><button>Before picker</button>{mode!=='context'&&picker}<RecordTable aria-label="Synthetic products" data={data} columns={columns as any} getRowId={r=>r.id} locale={rtl?'ar':'en'} {...(mode==='context'?{onDensityChange:change}:{density})}>{mode==='context'&&<RecordTable.Footer>{picker}</RecordTable.Footer>}</RecordTable><button>After picker</button><output aria-label="Density changes">{JSON.stringify(events)}</output></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
