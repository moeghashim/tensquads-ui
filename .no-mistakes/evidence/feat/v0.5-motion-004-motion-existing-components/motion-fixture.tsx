import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button, DataTable, StatTile, SegmentedControl, SegmentedControlItem, SegmentedControlIndicator, ApprovalCard, ChatReply} from '../packages/ui/src/react/index';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
function App(){
 const [reverse,setReverse]=useState(false),[value,setValue]=useState(19),[reply,setReply]=useState(''),[pending,setPending]=useState(false);
 const ar=new URLSearchParams(location.search).has('ar'); document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.lang=ar?'ar':'en';
 const request={approvalId:'local-1',action:'refund',content:'Disposable approval',contentHash:'local',rule:null,limit:null,amount:null,bot:'petra',taskId:'test'};
 return <main style={{padding:24,maxWidth:850,margin:'auto',display:'grid',gap:24}}>
 <h1>Existing component motion — local public API</h1>
 <Button id="loading" onClick={()=>new Promise<void>(resolve=>{(window as any).releasePending=resolve})}>Save changes</Button><button id="release" onClick={()=>(window as any).releasePending?.()}>Release pending</button>
 <SegmentedControl aria-label="View" defaultValue="a"><SegmentedControlIndicator/><SegmentedControlItem value="a">List</SegmentedControlItem><SegmentedControlItem value="b">Board</SegmentedControlItem><SegmentedControlItem value="c">Timeline</SegmentedControlItem></SegmentedControl>
 <button id="sort" onClick={()=>setReverse(!reverse)}>Reverse sort</button>
 <DataTable caption="Local sort fixture" columns={[{key:'name',label:'Name'}]} rows={(reverse?['c','b','a']:['a','b','c']).map(id=>({id,cells:{name:id.toUpperCase()}}))}/>
 <button id="increment" onClick={()=>setValue(value===19?120:19)}>Update metric</button><StatTile label={ar?'الإيرادات':'Revenue'} value={ar?new Intl.NumberFormat('ar-SA').format(value):`$${value}`} series={[1,4,2,8]}/>
 <ApprovalCard request={request}/><ApprovalCard request={{...request,approvalId:'local-2'}}/>
 <button id="stream" onClick={()=>{setReply('First paragraph.');setTimeout(()=>setReply('First paragraph.\n\nSecond paragraph.'),300)}}>Stream local reply</button><ChatReply reply={reply} isStreaming={true}/>
 </main>
}createRoot(document.getElementById('root')!).render(<App/>);
