import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {InsightCard, Bars} from '../packages/ui/src/react/index.ts';
import {TensquadsRenderer} from '../packages/ui/src/openui/index.ts';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import '../packages/ui/src/styles/base.css';
const q=new URLSearchParams(location.search), locale=q.get('locale')??'en';
document.documentElement.lang=locale; document.documentElement.dir=locale==='ar'?'rtl':'ltr';
const eventLog=[];
function App(){
 const [controlled,setControlled]=useState(true),[events,setEvents]=useState([]),[mode,setMode]=useState('accept');
 const [streaming,setStreaming]=useState(false);
 const handler=event=>{eventLog.push(event);setEvents([...eventLog]);if(mode==='veto')return false;if(mode==='reject')return Promise.reject(Error('Host rejected'));if(mode==='pending')return new Promise(resolve=>window.acceptPending=()=>resolve(true));return true;};
 const stream=`root = InsightCard("Streamed gap", "Synthetic evidence sentence", null, "machu", "Use this", null, null, false, null)`;
 return <main style={{maxWidth:680,margin:'auto',padding:16}}>
 <h1>Local library consumer</h1>
 <section id="controlled"><h2>Controlled finding</h2><InsightCard title="Controlled gap" finding="Synthetic controlled evidence" metric={{value:'34 SAR',label:'Proposed price'}} squadmate="machu" actionLabel="Use this" applied={controlled} onAppliedChange={setControlled}/></section>
 <section id="plain"><h2>Finding without optional props</h2><InsightCard title="Plain gap" finding="Synthetic neutral evidence"/></section>
 <label>Host response <select aria-label="Host response" value={mode} onChange={e=>setMode(e.target.value)}>{['accept','veto','reject','pending'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label><input type="checkbox" checked={streaming} onChange={e=>setStreaming(e.target.checked)}/>Streaming</label>
 <section id="stream"><h2>Streamed finding</h2><TensquadsRenderer stream={stream} locale={locale} isStreaming={streaming} onAction={handler}/></section>
 <output aria-label="Delivered actions">{JSON.stringify(events)}</output>
 <section id="bars"><h2>Unsorted comparable prices</h2><Bars rows={[{label:'Low',value:10,display:'10'},{label:'Owner',value:20,display:'20',highlight:true},{label:'High',value:40,display:'40'}]} target={{value:30,label:'Target 30'}}/></section>
 <section id="legacy"><h2>Legacy progress rows</h2><Bars rows={[{label:'Orders',value:1,display:'1'}]} style="progress"/></section>
 <section id="custom"><h2>Custom owner and target above data</h2><Bars rows={[{label:'Owner',value:20,display:'20',highlight:true}]} highlightLabel="Our shop" target={{value:100,label:'Target 100'}}/></section>
 <section id="zero"><h2>Zero boundary</h2><Bars rows={[{label:'Owner',value:0,display:'0',highlight:true}]} target={{value:0,label:'Target zero'}}/></section>
 <section id="null-bars"><h2>Stream with null placeholders</h2><TensquadsRenderer locale={locale} stream={'root = Bars([{label: "Orders", value: 1, display: "1", highlight: true}], null, null, null, null, null)'}/></section>
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
