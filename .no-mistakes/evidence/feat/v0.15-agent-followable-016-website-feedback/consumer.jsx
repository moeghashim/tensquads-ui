import { WebsiteBuildFrame as BaseWebsiteBuildFrame } from '../packages/ui/src/react/WebsiteBuildFrame/WebsiteBuildFrame.task016-base.tsx';
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HoursGrid, WebsiteBuildFrame as CurrentWebsiteBuildFrame } from '@tensquads/ui/react';
import { TensquadsRenderer } from '@tensquads/ui/openui';
import '@tensquads/ui/fonts.css';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
const q = new URLSearchParams(location.search);
const WebsiteBuildFrame=q.has('base')?BaseWebsiteBuildFrame:CurrentWebsiteBuildFrame;
document.documentElement.dir = q.get('dir') || 'ltr';
function App() {
 const [mount, setMount] = useState(false), [tick, setTick] = useState(0);
 const mode=q.get('mode');
 const sections=[
 {id:'same',title:'Headline',stepLabel:'Late-night service',tag:'Late-night service',why:'Synthetic research one',state:'done'},
 {id:'fallback',title:'Location & hours',tag:'Location & hours',why:'Synthetic research two',state:'done'},
 {id:'trim',title:'Headline three',stepLabel:'  Menu preview  ',tag:'Menu preview',why:'Synthetic research three',state:'done'},
 {id:'distinct',title:'Marketing headline',stepLabel:'Build menu',tag:'Below area average',why:'Synthetic research four',state:'done'},
 {id:'blank',title:'Contact',tag:' ',why:'Synthetic research five',state:'done'}];
 const midnightRows=[{id:'24',label:'End 24',spans:[{start:18,end:24}]},{id:'0',label:'End 0',spans:[{start:18,end:0}]},{id:'invalid',label:'Invalid start 24',spans:[{start:24,end:2}]},{id:'all',label:'All day',spans:[{start:0,end:24}]}];
 const rows=mode==='midnight'?midnightRows:[{id:'one',label:'Synthetic shop',spans:[{start:11,end:24}]}];
 const end=Number(q.get('end')||24);
 const stream=`root = HoursGrid("OpenUI midnight", 16, 2, [{id: "24", label: "End 24", spans: [{start: 18, end: 24}]}, {id: "0", label: "End 0", spans: [{start: 18, end: 0}]}], null, {start: 22, end: ${end}, label: "Midnight gap"}, "en")`;
 return <main style={{padding:16}}><h1>Task 016 live consumer</h1><button id="mount" onClick={()=>setMount(true)}>Mount components</button><button id="update" onClick={()=>setTick(tick+1)}>Update host {tick}</button><div style={{height:q.has('scrolled')?700:16}}/>{mount && <section key="stable">{mode==='labels'?<WebsiteBuildFrame address="synthetic.example" status="ready" sections={sections}/>:mode==='openui'?<TensquadsRenderer stream={stream}/>:<HoursGrid caption="Synthetic hours" startHour={mode==='midnight'?16:11} endHour={mode==='midnight'?2:3} rows={rows} gap={q.has('nogap')?undefined:{start:mode==='midnight'?22:1,end:mode==='midnight'?end:3,label:'Midnight gap'}} scrollToGap={!q.has('optout')}/>}</section>}<div style={{height:900}}/></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
