import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const rows = [
 {id:'a',name:'Alice record',person:'AbC',tag:'AbC',flag:true},
 {id:'b',name:'Bob record',person:'abc',tag:'abc',flag:false},
 {id:'c',name:'Spaced record',person:' AbC ',tag:' AbC ',flag:null},
 {id:'d',name:'Unset record',person:'other',tag:'other',flag:undefined},
 {id:'e',name:'Empty record',person:'other',tag:'other',flag:''},
];
const options=[{value:'AbC',label:'Alice'},{value:'abc',label:'Bob'},{value:' AbC ',label:'Spaced Alice'},{value:'other',label:'Other'}];
const columns=[{id:'name',header:'Name',type:'text',accessor:r=>r.name,width:240}, {id:'person',header:'Person',type:'person',accessor:r=>r.person,options,width:180},{id:'tag',header:'Tag',type:'tag',accessor:r=>r.tag,options,width:180},{id:'flag',header:'Flag',type:'boolean',accessor:r=>r.flag,width:150}];
const order=columns.map(c=>c.id); const hidden=[];
function App(){const [events,setEvents]=useState([]);const [acceptedOrder,setOrder]=useState(order);const [acceptedHidden,setHidden]=useState(hidden);const accept=new URLSearchParams(location.search).has('accept');const reject=(kind,value)=>{setEvents(e=>[...e,{kind,value}]);if(accept){if(kind==='order')setOrder(value);else setHidden(value)}}; return <main style={{padding:32}}><h1>RecordTable controlled contract</h1><p>Five synthetic rows: case-distinct and whitespace-distinct options; true, false, null, undefined and blank boolean values.</p><RecordTable.ColumnsButton columns={columns} columnOrder={accept?acceptedOrder:order} hiddenColumns={accept?acceptedHidden:hidden} onColumnOrderChange={v=>reject('order',v)} onHiddenColumnsChange={v=>reject('hidden',v)}/><RecordTable aria-label="Contract records" columns={columns} data={rows} getRowId={r=>r.id} columnOrder={accept?acceptedOrder:order} hiddenColumns={accept?acceptedHidden:hidden} onColumnOrderChange={v=>reject('order',v)} onHiddenColumnsChange={v=>reject('hidden',v)} empty={<p>No matching records</p>}/><output aria-label="Host requests">{JSON.stringify(events)}</output></main>};
createRoot(document.getElementById('root')).render(<App/>);
