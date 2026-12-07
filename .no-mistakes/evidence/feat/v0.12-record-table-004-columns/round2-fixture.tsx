import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../../../packages/ui/src/react/RecordTable/RecordTable';
import type {RecordColumn,ColumnFilter} from '../../../packages/ui/src/react/RecordTable/types';
import '../../../packages/ui/src/fonts.css';
import '../../../packages/ui/src/tokens/tokens.css';
import '../../../packages/ui/src/styles/styles.css';
const rows = [
{id:'a',name:'Alpha',tag:'AbC',person:'AbC',boolean:true,url:'alpha.example'},
{id:'b',name:'Beta',tag:'abc',person:'abc',boolean:false,url:'beta.example'},
{id:'c',name:'Gamma',tag:' padded ',person:' padded ',boolean:null,url:''},
{id:'d',name:'Delta',tag:'plain',person:'plain',boolean:undefined,url:'delta.example'},
{id:'e',name:'Epsilon',tag:'plain',person:'plain',boolean:'',url:'epsilon.example'},
];
const columns:RecordColumn<typeof rows[number]>[] = [
{id:'name',header:'Name',type:'text',accessor:r=>r.name,width:180},
{id:'tag',header:'Tag',type:'tag',accessor:r=>r.tag,width:160,options:[{value:'AbC',label:'Upper option'},{value:'abc',label:'Lower option'},{value:' padded ',label:'Padded option'},{value:'plain',label:'Plain'}]},
{id:'person',header:'Person',type:'person',accessor:r=>r.person,width:160,options:[{value:'AbC',label:'Alice'},{value:'abc',label:'Bob'},{value:' padded ',label:'Carol'},{value:'plain',label:'Dan'}]},
{id:'boolean',header:'Enabled',type:'boolean',accessor:r=>r.boolean,width:100},
{id:'url',header:'URL',type:'url',accessor:r=>r.url,width:180},
];
const stableOrder = columns.map(c=>c.id);
function App(){
const [filters,setFilters] = useState<ColumnFilter[]>([]);
const [order,setOrder] = useState(stableOrder);
const [hidden,setHidden] = useState<string[]>([]);
const [reject,setReject] = useState(true);
const [events,setEvents] = useState<string[]>([]);
const onOrder = (next:string[])=>{setEvents(e=>[...e,next.join(',')]);if(!reject)setOrder(next)};
return <main style={{padding:32,maxWidth:1100}}><h1>RecordTable isolated contract checks</h1><p>Synthetic case-sensitive options and blank booleans. Controlled order can reject proposals.</p><label><input type="checkbox" checked={reject} onChange={e=>setReject(e.target.checked)}/>Reject order changes</label><div style={{display:'flex',gap:12,marginBlock:16}}><RecordTable.FilterBar columns={columns} filters={filters} onFiltersChange={setFilters}/><RecordTable.ColumnsButton columns={columns} columnOrder={order} onColumnOrderChange={onOrder} hiddenColumns={hidden} onHiddenColumnsChange={setHidden}/></div><RecordTable aria-label="Synthetic records" columns={columns} data={rows} getRowId={r=>r.id} filters={filters} onFiltersChange={setFilters} columnOrder={order} onColumnOrderChange={onOrder} hiddenColumns={hidden} onHiddenColumnsChange={setHidden} empty={<p>No matching synthetic records</p>}/><p>Authoritative order: <output data-testid="authority">{order.join(',')}</output></p><p>Order proposals: <output data-testid="proposals">{events.join(';')}</output></p></main>
}
createRoot(document.getElementById('root')!).render(<App/>);
