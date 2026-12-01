import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Feedback} from '../packages/ui/src/react/Feedback/Feedback.tsx';
import {Citation} from '../packages/ui/src/react/Citation/Citation.tsx';
import {Suggestions} from '../packages/ui/src/react/Suggestions/Suggestions.tsx';
import {StarterCards} from '../packages/ui/src/react/StarterCards/StarterCards.tsx';
import {ChatReply} from '../packages/ui/src/react/ChatReply/ChatReply.tsx';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import './host.css';
const params = new URLSearchParams(location.search);
const locale=params.get('locale') || 'en';
document.documentElement.lang=locale; document.documentElement.dir=locale==='ar'?'rtl':'ltr';
function Host(){
 const [rating,setRating]=useState('down'),[accept,setAccept]=useState(true),[calls,setCalls]=useState([]),[pending,setPending]=useState([]),[mode,setMode]=useState('pending'),[streaming,setStreaming]=useState(false),[locked,setLocked]=useState(false),[actions,setActions]=useState([]);
 const submit=note=>{setCalls(c=>[...c,note]);if(mode==='throw')throw Error('synthetic rejection');if(mode==='reject')return Promise.reject(Error('synthetic rejection'));return new Promise((resolve,reject)=>setPending(p=>[...p,{resolve,reject}]))};
 return <main><h1>Chat contract exercise — synthetic local inputs</h1>
 <nav>{['up','down',null].map(v=><button key={String(v)} onClick={()=>setRating(v)}>Set {String(v)}</button>)}<button onClick={()=>setAccept(!accept)}>Accept changes: {String(accept)}</button>
 {['pending','reject','throw'].map(v=><button key={v} onClick={()=>setMode(v)}>Mode {v}</button>)}
 <button onClick={()=>pending[0]?.resolve()}>Resolve oldest</button><button onClick={()=>pending.at(-1)?.resolve()}>Resolve latest</button></nav>
 <section aria-label="Controlled feedback"><h2>Controlled feedback</h2><Feedback value={rating} onValueChange={v=>accept&&setRating(v)} onNoteSubmit={submit}/><output aria-label="Submissions">{JSON.stringify(calls)}</output></section>
 <section aria-label="Disabled prompts"><h2>Disabled prompts</h2><Suggestions items={['Blocked suggestion']} disabled onSelect={()=>setActions(a=>[...a,'WRONG'])}/><StarterCards items={[{title:'Blocked starter'}]} disabled onSelect={()=>setActions(a=>[...a,'WRONG'])}/></section>
 <section aria-label="Citation destinations"><h2>Citation destinations</h2><Citation index={7} title="Unsafe destination" href="javascript:alert(1)"/><Citation index={8} title="Safe destination" href="https://example.com/source"/></section>
 <section aria-label="OpenUI controls"><h2>OpenUI controls</h2><button onClick={()=>setStreaming(!streaming)}>Streaming: {String(streaming)}</button><button onClick={()=>setLocked(!locked)}>Locked: {String(locked)}</button>
 <ChatReply locale={locale} reply={'```openui\n'+'root = Suggestions([{ label: "Choose suggestion", prompt: "Inspect delayed orders" }])'+'\n```'} isStreaming={streaming} locked={locked} onAction={event=>setActions(a=>[...a,event])}/>
 <ChatReply locale={locale} reply={'```openui\n'+'root = StarterCards([{ title: "Choose starter", description: "Synthetic prompt", prompt: "Inspect weekly revenue", icon: "bar-chart" }])'+'\n```'} isStreaming={streaming} locked={locked} onAction={event=>setActions(a=>[...a,event])}/>
 <output aria-label="Actions">{JSON.stringify(actions)}</output></section></main>;
}createRoot(document.getElementById('root')).render(<Host/>);
