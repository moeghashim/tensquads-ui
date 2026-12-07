import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../../../packages/ui/src/react/RecordTable/RecordTable';
import {Card} from '../../../packages/ui/src/react/Card/Card';
import '../../../packages/ui/src/fonts.css';
import '../../../packages/ui/src/tokens/tokens.css';
import '../../../packages/ui/src/styles/styles.css';
function App(){
 const [events,setEvents]=useState<any[]>([]);
 const [rows,setRows]=useState([{id:'r1',name:'Oud Reserve',status:'Live',owner:'Noura'},{id:'r2',name:'Coffee',status:'Draft',owner:'Sara'}]);
 const query=new URLSearchParams(location.search); const agent=query.has('agent'); const column=query.has('column'); const rowOpen=query.has('rowOpen');
 const log=(...args:any[])=>setEvents(e=>[...e,args]);
 const cols:any[]=agent?[{id:'description',header:'Arabic description',type:'agent',squadmate:'alexandria',accessor:()=>'',agentState:()=> 'failed',width:300,...(column?{onCellRetry:(...a:any[])=>log('column-retry',...a)}:{})},{id:'name',header:'Product',type:'text',accessor:(r:any)=>r.name}]:[
 {id:'name',header:'Product',type:'text',editable:true,width:240,accessor:(r:any)=>r.name},
 {id:'status',header:'Status',type:'tag',editable:true,width:180,accessor:(r:any)=>r.status,options:[{value:'Live'},{value:'Draft'}]},
 {id:'owner',header:'Owner',type:'person',editable:true,width:180,accessor:(r:any)=>r.owner,options:[{value:'Noura'},{value:'Sara'}]}];
 return <main style={{padding:'var(--ts-space-6)',fontFamily:'var(--ts-font-sans)'}}><h1>RecordTable live regression checks</h1><p>Synthetic local product records. Callback output below is recorded by this disposable host.</p><Card title={agent?'First-column agent retry':'IME editors'} flush><RecordTable aria-label="Regression products" data={rows} getRowId={r=>r.id} columns={cols} selectable={false} onCellCommit={(id,col,value)=>{log('commit',id,col,value);setRows(rs=>rs.map(r=>r.id===id?{...r,[col]:value}:r))}} onCellRetry={(...a)=>log('table-retry',...a)} {...(rowOpen?{onRowOpen:(id:string)=>log('row-open',id)}:{})}/></Card><h2>Host callback events</h2><pre id="events">{JSON.stringify(events,null,2)}</pre></main>
}
createRoot(document.getElementById('root')!).render(<App/>);
