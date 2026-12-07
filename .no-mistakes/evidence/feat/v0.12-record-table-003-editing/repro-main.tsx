import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable';
import {DataTable,EntityCell} from '../packages/ui/src/react/DataTable/DataTable';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';

const columns:any[]=[
{id:'name',header:'Name',type:'text',editable:true,width:180,accessor:r=>r.name},
{id:'price',header:'Price',type:'currency',editable:true,width:120,accessor:r=>r.price},
{id:'stock',header:'Stock',type:'number',editable:true,inputType:'numeric',width:100,accessor:r=>r.stock,aggregate:'sum'},
{id:'url',header:'URL',type:'url',editable:true,width:160,accessor:r=>r.url},
{id:'date',header:'Date',type:'date',editable:true,width:140,accessor:r=>r.date},
{id:'tag',header:'Tag',type:'tag',editable:true,width:130,accessor:r=>r.tag,options:[{value:'Live',tone:'success'},{value:'Draft'}]},
{id:'person',header:'Person',type:'person',editable:true,width:180,accessor:r=>r.person,options:[{value:'✨ Noura Ali'},{value:'Khalid Omar'}]},
{id:'featured',header:'Featured',type:'boolean',editable:true,width:100,accessor:r=>r.featured}];
const initial=Array.from({length:120},(_,i)=>({id:`r${i}`,name:i===0?'✨ Royal Oud':`Product ${String(i).padStart(3,'0')}`,price:890-i,stock:9,url:'https://example.test/item',date:i===0?1796342400000:i===1?'2026-12-04T00:00:00Z':'2026-12-04',tag:'Live',person:'✨ Noura Ali',featured:true}));
function App(){const [rows,setRows]=useState(initial);const [status,setStatus]=useState({});const [selection,setSelection]=useState<string[]>([]);const [events,setEvents]=useState<any[]>([]);const [open,setOpen]=useState('');return <main style={{padding:24}}><h1>RecordTable live validation — synthetic catalog</h1><button id="outside">Outside editor</button><button id="saved" onClick={()=>setStatus(Object.fromEntries(Object.keys(status).map(k=>[k,'saved'])))}>Finish saves</button><RecordTable aria-label="Editing catalog" data={rows} columns={columns} getRowId={r=>r.id} maxHeight={300} selection={selection} onSelectionChange={setSelection} cellStatus={status} onRowOpen={setOpen} onCellCommit={(id,col,value)=>{setRows(prev=>prev.map(r=>r.id===id?{...r,[col]:col==='price'||col==='stock'?Number(value):value}:r));setStatus(prev=>({...prev,[`${id}:${col}`]:'saving'}));setEvents(prev=>[...prev,{id,col,value}]);}} selectionBar={({rowIds})=><button data-agent-confirm={`Delete ${rowIds.length} rows`} onClick={()=>{setRows(prev=>prev.filter(r=>!rowIds.includes(r.id)));setSelection([])}}>Delete selected</button>}/><output id="selection">{JSON.stringify(selection)}</output><output id="events">{JSON.stringify(events)}</output><output id="opened">{open}</output><h2>Separate table</h2><RecordTable aria-label="Other catalog" data={initial.slice(0,5)} columns={columns.slice(0,2)} getRowId={r=>r.id} maxHeight={250}/><h2>DataTable initials</h2><DataTable caption="Initials" columns={[{key:"name",label:"Name"}]} rows={[{id:"symbol",cells:{name:<EntityCell name="✨ Noura Ali" detail="Synthetic person"/>}}]}/></main>}
createRoot(document.getElementById('root')!).render(<App/>);
