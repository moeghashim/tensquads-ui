import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RecordTable} from '../packages/ui/src/react/RecordTable/RecordTable';
import {TensquadsRenderer} from '../packages/ui/src/openui/TensquadsRenderer';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const columns = [{id:'name',header:'Name',type:'text',accessor:r=>r.name,aggregate:'count'}, {id:'price',header:'Price',type:'number',accessor:r=>r.price,aggregate:'sum'}];
const data = [{id:'A',name:'Alpha',price:20},{id:'B',name:'Beta',price:10},{id:'C',name:'Gamma',price:null}];
const base = 'root = RecordTable("Stream records", [{id:"name",header:"Name",type:"text"},{id:"price",header:"Price",type:"number",aggregate:"sum"}], [{id:"A",cells:{name:"Alpha",price:20}},{id:"B",cells:{name:"Beta",price:10}}]';
function App(){
 const [active,setActive]=useState({rowId:'A',columnId:'name'});
 const [stream,setStream]=useState(base+')');
 return <main style={{padding:24}}><h1>RecordTable public API browser fixture</h1>
 <button onClick={()=>setActive({rowId:'B',columnId:'price'})}>Host activates Beta price</button>
 <RecordTable aria-label="Controlled records" data={data} columns={columns} getRowId={r=>r.id} activeCell={active} onActiveCellChange={setActive}/>
 <button onClick={()=>setStream(base+', {columnId:"price",direction:"asc"})')}>Stream ascending</button>
 <button onClick={()=>setStream(base+', {columnId:"price",direction:"desc"})')}>Stream descending</button>
 <TensquadsRenderer stream={stream} locale="en"/>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
