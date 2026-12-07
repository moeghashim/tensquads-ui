import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable';
const rows = [
{id:'a',name:'Alice row',person:'AbC',tag:' Live ',flag:true},
{id:'b',name:'Bob row',person:'abc',tag:'live',flag:false},
{id:'c',name:'Blank null',person:'other',tag:'Live',flag:null},
{id:'d',name:'Blank undefined',person:'other',tag:'other',flag:undefined},
{id:'e',name:'Blank string',person:'other',tag:'other',flag:''}
];
const columns = [
{id:'name',header:'Name',type:'text',accessor:r=>r.name,width:240},
{id:'person',header:'Person',type:'person',accessor:r=>r.person,width:180,options:[{value:'AbC',label:'Alice'},{value:'abc',label:'Bob'},{value:'other',label:'Other'}]},
{id:'tag',header:'Tag',type:'tag',accessor:r=>r.tag,width:160,options:[{value:' Live ',label:'Padded live'},{value:'live',label:'Lower live'},{value:'Live',label:'Title live'},{value:'other',label:'Other'}]},
{id:'flag',header:'Flag',type:'boolean',accessor:r=>r.flag,width:120}
];
const order=['name','person','tag','flag'];
function App(){
const [filters,setFilters]=useState([]);
const [server,setServer]=useState(false);
const [events,setEvents]=useState([]);
const [freeOrder,setFreeOrder]=useState(order);
const reject=next=>setEvents(e=>[...e,next]);
return <><h1>RecordTable local contract checks</h1><section id="filter"><h2>Exact options and blank booleans</h2>
<RecordTable.FilterBar columns={columns} filters={filters} onFiltersChange={setFilters}/>
<button onClick={()=>setServer(s=>!s)}>Server filtering: {String(server)}</button>
<RecordTable data={rows} columns={columns} getRowId={r=>r.id} aria-label="Option identity" filters={filters} onFiltersChange={setFilters} onColumnFilter={()=>server} empty={<p>No matching synthetic records</p>}/>
</section><section id="controlled"><h2>Host rejects column reorder and hiding</h2>
<RecordTable.ColumnsButton columns={columns} columnOrder={order} onColumnOrderChange={reject} hiddenColumns={[]} onHiddenColumnsChange={()=>{}}/>
<RecordTable data={rows} columns={columns} getRowId={r=>r.id} aria-label="Rejected reorder" columnOrder={order} onColumnOrderChange={reject} hiddenColumns={[]} onHiddenColumnsChange={()=>{}}/>
<output aria-label="Reorder requests">{JSON.stringify(events)}</output>
</section><section id="uncontrolled"><h2>Uncontrolled columns</h2>
<RecordTable.ColumnsButton columns={columns} columnOrder={freeOrder} onColumnOrderChange={setFreeOrder}/><RecordTable data={rows} columns={columns} getRowId={r=>r.id} aria-label="Uncontrolled reorder" columnOrder={freeOrder} onColumnOrderChange={setFreeOrder}/>
</section></>
}
createRoot(document.getElementById('root')).render(<App/>);
