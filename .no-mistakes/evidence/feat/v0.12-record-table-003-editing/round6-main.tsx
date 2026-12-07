import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable';
import {EntityCell} from '../packages/ui/src/react/DataTable/DataTable';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const columns=[
{id:'name',header:'Name',type:'text',editable:true,width:220,accessor:r=>r.name},
{id:'price',header:'Price',type:'currency',editable:true,width:125,accessor:r=>r.price},
{id:'stock',header:'Stock',type:'number',editable:true,inputType:'numeric',width:100,accessor:r=>r.stock},
{id:'url',header:'URL',type:'url',editable:true,width:180,accessor:r=>r.url},
{id:'date',header:'Date',type:'date',editable:true,width:145,accessor:r=>r.date},
{id:'tag',header:'Status',type:'tag',editable:true,width:120,accessor:r=>r.tag,options:[{value:'Live',tone:'success'},{value:'Draft'}]},
{id:'owner',header:'Owner',type:'person',editable:true,width:170,accessor:r=>r.owner,options:[{value:'Noura Ali'},{value:'Khalid Hamad'}]},
{id:'flag',header:'Featured',type:'boolean',editable:true,width:90,accessor:r=>r.flag}];
function App(){const [rows,setRows]=useState(()=>Array.from({length:150},(_,i)=>({id:`r${i}`,name:i===0?'★ Royal Oud':i===1?'✨ نورة العتيبي':`Product ${String(i).padStart(3,'0')}`,price:890,stock:9,url:'https://example.test/item',date:i===0?1796342400000:'2026-12-04T00:00:00Z',tag:'Live',owner:'Noura Ali',flag:true}))); const [status,setStatus]=useState({}); const [events,setEvents]=useState([]);const [selection,setSelection]=useState([]);
return <main style={{padding:24}}><h1>RecordTable — isolated synthetic catalog</h1><button id="outside">Outside target</button><output id="events">{JSON.stringify(events)}</output><output id="selected">{JSON.stringify(selection)}</output><RecordTable aria-label="Synthetic catalog" data={rows} getRowId={r=>r.id} columns={columns} maxHeight={320} selection={selection} onSelectionChange={setSelection} onRowOpen={id=>setEvents(p=>[...p,`open:${id}`])} onCellCommit={(id,col,value)=>{setEvents(p=>[...p,{id,col,value}]);setRows(p=>p.map(r=>r.id===id?{...r,[col]:col==='stock'||col==='price'?Number(value):value}:r));setStatus(p=>({...p,[`${id}:${col}`]:'saving'}));}} cellStatus={status} selectionBar={({rowIds})=><button data-agent-confirm={`Delete ${rowIds.length} records`} onClick={()=>{setRows(p=>p.filter(r=>!rowIds.includes(r.id)));setSelection([])}}>Delete</button>}/><button id="saved" onClick={()=>setStatus(p=>Object.fromEntries(Object.keys(p).map(k=>[k,'saved'])))}>Finish saving</button><h2>Independent table</h2><RecordTable aria-label="Foreign catalog" data={rows.slice(0,6)} getRowId={r=>r.id} columns={columns.slice(0,3)} maxHeight={260}/><section id="initials"><EntityCell name="★ Royal Oud" detail="English symbol prefix"/><EntityCell name="✨ نورة العتيبي" detail="Arabic symbol prefix"/></section></main>}
createRoot(document.getElementById('root')).render(<App/>);
