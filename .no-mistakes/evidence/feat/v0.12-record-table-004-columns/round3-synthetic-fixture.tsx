import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable';
const data = [
 {id:'alice',name:'Alice record',person:'AbC',tag:'AbC',flag:true},
 {id:'bob',name:'Bob record',person:'abc',tag:'abc',flag:false},
 {id:'space',name:'Space record',person:' abc ',tag:' abc ',flag:null},
 {id:'unset',name:'Unset record',person:null,tag:null},
 {id:'empty',name:'Empty record',person:'',tag:'',flag:''}
];
const options=[{value:'AbC',label:'Alice'},{value:'abc',label:'Bob'},{value:' abc ',label:'Spaced'}];
const columns=[{id:'name',header:'Name',type:'text',accessor:r=>r.name,width:240},
{id:'person',header:'Person',type:'person',accessor:r=>r.person,options,width:200},
{id:'tag',header:'Tag',type:'tag',accessor:r=>r.tag,options,width:200},
{id:'flag',header:'Flag',type:'boolean',accessor:r=>r.flag,width:140}];
const original=['name','person','tag','flag'];
function App(){
 const [requests,setRequests]=useState([]);
 const reject=new URLSearchParams(location.search).has('reject');
 const [filters,setFilters]=useState([]);
 return <main style={{padding:24}}><h1>RecordTable isolated contract checks</h1><p>Synthetic records: case-sensitive and whitespace option IDs; true, false and empty booleans.</p>
 <RecordTable.FilterBar columns={columns} filters={filters} onFiltersChange={setFilters}/>
 <RecordTable.ColumnsButton columns={columns} {...(reject?{columnOrder:original,onColumnOrderChange:n=>setRequests(r=>[...r,n])}:{})}/>
 <RecordTable data={data} columns={columns} getRowId={r=>r.id} aria-label="Synthetic records" filters={filters} onFiltersChange={setFilters} {...(reject?{columnOrder:original,onColumnOrderChange:n=>setRequests(r=>[...r,n])}:{})} empty={<p>No matching synthetic records</p>}/>
 <output aria-label="Order requests">{JSON.stringify(requests)}</output></main>
}
createRoot(document.getElementById('root')).render(<App/>);
