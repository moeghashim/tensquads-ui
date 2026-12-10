import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {InsightCard} from '@tensquads/ui/react';
import {TensquadsRenderer} from '@tensquads/ui/openui';
import {createAgent} from '@ui-sdk/react/agent';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
const params = new URLSearchParams(location.search);
const mode=params.get('mode') || 'normal';
const seen=[];
window.agent=createAgent({allow:step=>{seen.push(step);return !step.confirm}});
window.seen=seen;
window.calls=[];
let settle;
window.finish=(outcome)=>settle(outcome);
const stream='root = InsightCard("Local synthetic market gap", "No sample competitors open after 01:00.", null, null, "Use this", "Used", null, false, null)';
function App(){
 const [applied,setApplied]=useState(false);
 const [events,setEvents]=useState([]);
 const [streaming,setStreaming]=useState(mode==='streaming');
 window.endStream=()=>setStreaming(false);
 const record=(value)=>{window.calls.push(value);setEvents([...window.calls]);};
 const change=(next)=>{
  record(next);
  if(mode==='veto')return false;
  if(mode==='async')return new Promise((resolve,reject)=>{settle=(outcome)=>outcome==='reject'?reject(new Error('Synthetic host refusal')):resolve(outcome)});
  if(mode==='controlled')setApplied(next);
 };
 return <main style={{maxWidth:700,margin:'32px auto',padding:16}}>
  <h1>InsightCard public consumer</h1><p>Local synthetic data — {mode}</p>
  {mode==='openui'||mode==='streaming'?<TensquadsRenderer stream={stream} isStreaming={streaming} onAction={action=>{record(action);return true;}}/>:
  <InsightCard title="Local synthetic market gap" finding="No sample competitors open after 01:00." metric={{value:'01:00–03:00',label:'0 sample competitors'}} actionLabel="Use this" appliedLabel="Used" defaultApplied={mode==='default'} applied={mode==='controlled'||mode==='locked'?applied:undefined} disabled={mode==='disabled'} onAppliedChange={change}/>}
  <h2>Host callback events</h2><pre aria-label="Host callback events">{JSON.stringify(events,null,2)}</pre>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
