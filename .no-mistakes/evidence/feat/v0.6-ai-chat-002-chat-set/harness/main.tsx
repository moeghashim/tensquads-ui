import '../packages/ui/src/openui/index.ts';
import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Feedback, BranchSwitcher, BranchSwitcherContent, Citation, Suggestions, StarterCards, ChatReply} from '../packages/ui/src/react/index.ts';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import './style.css';
function App(){
 const [rating,setRating]=useState('down'); const [branch,setBranch]=useState(2); const [total,setTotal]=useState(3);
 const [locked,setLocked]=useState(false); const [streaming,setStreaming]=useState(false); const [action,setAction]=useState(null);
 const [locale,setLocale]=useState('en');
 Object.assign(window,{hostRating:setRating,hostBranch:setBranch,hostTotal:setTotal,hostStreaming:setStreaming,hostLocked:setLocked,hostLocale:setLocale});
 window.requests??=[];
 const submit=(note)=>new Promise((resolve,reject)=>{window.requests.push({note,resolve,reject});document.querySelector('#requests').textContent=JSON.stringify(window.requests.map(x=>x.note));});
 return <><h1>Local chat-set contract exercise</h1>
 <section aria-label="Controlled feedback"><h2>Controlled feedback</h2><Feedback value={rating} onValueChange={x=>{window.ratingRequest=x;}} onNoteSubmit={submit} locale={locale}/><pre id="requests">[]</pre></section>
 <section aria-label="Controlled branches"><h2>Controlled branches</h2><BranchSwitcherContent branchKey={branch}><p>Draft {branch}</p></BranchSwitcherContent><BranchSwitcher value={branch} total={total} onValueChange={setBranch} locale={locale}/><button>Outside control</button></section>
 <section aria-label="Unsafe citation"><h2>Unsafe citation</h2><Citation index={1} title="Unsafe source" excerpt="Script URLs must never become links" href={new URLSearchParams(location.search).has("safe") ? "#source" : "javascript:window.compromised=true"}/></section>
 <section aria-label="Disabled prompts"><h2>Disabled prompts</h2><Suggestions disabled items={['Do not send']} onSelect={()=>window.disabledAction=true}/><StarterCards items={[{title:'Disabled card',disabled:true}]} onSelect={()=>window.disabledAction=true}/></section>
 <section aria-label="OpenUI prompts"><h2>OpenUI prompts</h2><ChatReply locale={locale} isStreaming={streaming} locked={locked} onAction={e=>{setAction(e);setLocked(true);}} reply={'```openui\nroot = Suggestions([{label: "Visible suggestion", prompt: "Send chosen suggestion"}], "Stream suggestions")\n```\n\n```openui\nroot = StarterCards([{title: "Visible starter", prompt: "Send chosen starter", icon: "inbox"}], "Stream starters")\n```'}/><pre id="action">{JSON.stringify(action)}</pre></section>
 </>;
}
createRoot(document.getElementById('root')).render(<App/>);
