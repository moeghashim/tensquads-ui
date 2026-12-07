import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable';
import {EntityCell} from '../packages/ui/src/react/DataTable/DataTable';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const initial = [
{id:'a',name:'★ Royal Oud',price:890,stock:9,tag:'Live',person:'Noura Ali',url:'https://example.test/a',date:1796342400000,flag:true},
{id:'b',name:'★ نورة العتيبي',price:640,stock:10,tag:'Draft',person:'Khalid Ali',url:'https://example.test/b',date:'2026-12-04T00:00:00Z',flag:false},
{id:'c',name:'100ml Rose Attar',price:520,stock:11,tag:'Live',person:'Noura Ali',url:'https://example.test/c',date:'2026-12-05',flag:true},
];
const columns = [
{id:'name',header:'Name',type:'text',width:190,editable:true,accessor:r=>r.name},
{id:'price',header:'Price',type:'currency',width:110,editable:true,accessor:r=>r.price},
{id:'stock',header:'Stock',type:'number',width:100,editable:true,accessor:r=>r.stock,aggregate:'sum'},
{id:'tag',header:'Tag',type:'tag',width:100,editable:true,accessor:r=>r.tag,options:[{value:'Live',tone:'success'},{value:'Draft'}]},
{id:'person',header:'Person',type:'person',width:160,editable:true,accessor:r=>r.person,options:[{value:'Noura Ali'},{value:'Khalid Ali'}]},
{id:'url',header:'URL',type:'url',width:180,editable:true,accessor:r=>r.url},
{id:'date',header:'Date',type:'date',width:130,editable:true,accessor:r=>r.date},
{id:'flag',header:'Flag',type:'boolean',width:70,editable:true,accessor:r=>r.flag},
];
function Host(){
const [rows,setRows]=useState(initial); const [events,setEvents]=useState([]); const [status,setStatus]=useState({});
return <main style={{padding:24,fontFamily:"sans-serif"}}><style>{"pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}"}</style><h1>RecordTable isolated contract host</h1><button onClick={()=>setStatus({'a:price':'saving'})}>Saving</button><button onClick={()=>setStatus({'a:price':'saved'})}>Saved</button><button onClick={()=>setStatus({})}>Reset marks</button><button>Outside</button>
<RecordTable aria-label="Contract catalog" data={rows} getRowId={r=>r.id} columns={columns} cellStatus={status} onRowOpen={id=>setEvents(v=>[...v,{open:id}])} onCellCommit={(id,col,value)=>{setEvents(v=>[...v,{id,col,value}]);setRows(v=>v.map(r=>r.id===id?{...r,[col]:col==='price'||col==='stock'?Number(value):value}:r));}} selectionBar={({rowIds})=><button data-agent-confirm={`Delete ${rowIds.length} records`} onClick={()=>setRows(v=>v.filter(r=>!rowIds.includes(r.id)))}>Delete</button>}/>
<h2>Leading-symbol entity tiles</h2><EntityCell name="★ Royal Oud" detail="English"/><EntityCell name="★ نورة العتيبي" detail="Arabic"/><EntityCell name="100ml Rose Attar" detail="Numeric prefix"/>
<pre id="events">{JSON.stringify(events)}</pre><pre id="rows">{JSON.stringify(rows)}</pre></main>
}
createRoot(document.getElementById('root')).render(<Host/>);
