import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable.tsx';
import {EntityCell} from '../packages/ui/src/react/DataTable/DataTable.tsx';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import './host.css';
const columns = [
{id:'name',header:'Name',type:'text',editable:true,width:220,accessor:r=>r.name},
{id:'price',header:'Price',type:'currency',editable:true,width:120,accessor:r=>r.price,aggregate:'avg'},
{id:'stock',header:'Stock',type:'number',editable:true,inputType:'numeric',width:100,accessor:r=>r.stock,aggregate:'sum'},
{id:'url',header:'URL',type:'url',editable:true,width:180,accessor:r=>r.url},
{id:'date',header:'Date',type:'date',editable:true,width:140,accessor:r=>r.date},
{id:'tag',header:'Status',type:'tag',editable:true,width:120,accessor:r=>r.tag,options:[{value:'Live',tone:'success'},{value:'Draft',tone:'warning'}]},
{id:'person',header:'Owner',type:'person',editable:true,width:170,accessor:r=>r.person,options:[{value:'Noura Ali'},{value:'Sara Khan'}]},
{id:'flag',header:'Featured',type:'boolean',editable:true,width:90,accessor:r=>r.flag}
];
function App(){
const [rows,setRows]=useState(()=>Array.from({length:new URLSearchParams(location.search).has("small")?6:100},(_,i)=>({id:`r${i}`,name:i===0?'— 2026 & Beta':`Record ${String(i).padStart(3,'0')}`,price:100+i,stock:i+1,url:'https://example.test/item',date:i===0?1796342400000:i===1?'2026-12-04T00:00:00Z':'2026-12-04',tag:'Live',person:'Noura Ali',flag:false})));
const [selection,setSelection]=useState([]);const [commits,setCommits]=useState([]);const [opens,setOpens]=useState([]);const [status,setStatus]=useState({});
return <><h1>RecordTable D54 live host</h1><p>Synthetic catalog; all editors, 100 virtualized rows, host-owned values.</p>
<button onClick={()=>setStatus({'r0:price':'saving'})}>Show saving</button><button onClick={()=>setStatus({'r0:price':'saved'})}>Show saved</button><button onClick={()=>setStatus({})}>Reset marks</button>
<RecordTable aria-label="Synthetic catalog" data={rows} columns={columns} getRowId={r=>r.id} maxHeight={320} selection={selection} onSelectionChange={setSelection} onRowOpen={id=>setOpens(v=>[...v,id])} onCellCommit={(id,col,value)=>{setCommits(v=>[...v,{id,col,value}]);setRows(v=>v.map(r=>r.id===id?{...r,[col]:col==='price'||col==='stock'?Number(value):value}:r));setStatus({[`${id}:${col}`]:'saved'});}} cellStatus={status} selectionBar={({rowIds})=><button data-agent-confirm={`Delete ${rowIds.length} records`} onClick={()=>{setRows(v=>v.filter(r=>!rowIds.includes(r.id)));setSelection([])}}>Delete</button>}/>
<output id="selection">{JSON.stringify(selection)}</output><output id="commits">{JSON.stringify(commits)}</output><output id="opens">{JSON.stringify(opens)}</output>
<h2>Independent table</h2><RecordTable aria-label="Other catalog" data={rows.slice(0,6)} columns={columns.slice(0,2)} getRowId={r=>r.id} maxHeight={310}/>
<h2>DataTable symbol initials</h2><div id="entity"><EntityCell name="— 2026 & Beta" detail="Symbol-leading name"/></div><div id="arabic-entity"><EntityCell name="عود & مسك ٦٠ جم" detail="Arabic initials"/></div></>;
}createRoot(document.getElementById('root')!).render(<App/>);
