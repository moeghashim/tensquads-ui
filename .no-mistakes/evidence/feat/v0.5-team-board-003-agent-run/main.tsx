import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AgentRun, ChatAssistantMessage, ChatStep, ChatReply, useChat} from '../packages/ui/src/react/index.ts';
import {TensquadsRenderer} from '../packages/ui/src/openui/index.ts';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const fixture = 'root = AgentRun("kyoto", "Verification output", "done", [{id: "read", label: "Review output", status: "done"}], "00:11", {label: "Ship", name: "ship"}, {label: "View draft", name: "view_draft"})';
function App() {
 const [streaming, setStreaming] = useState(true);
 const [allow, setAllow] = useState(false);
 const [events, setEvents] = useState([]);
 const chat = useChat({endpoint: '/unused', onAction: () => allow, transport: async function*(){yield 'Action recorded by local transport.';}});
 return <main style={{maxWidth: 780, margin:'20px auto', padding:16}}>
 <h1>AgentRun integration verification</h1>
 <section aria-label="Attribution variants">
 <h2>Chat attribution</h2>
 <ChatAssistantMessage id="plain" data-testid="plain"><p>Plain assistant content.</p></ChatAssistantMessage>
 <ChatAssistantMessage author="Pisa" invokedBy="Moe" timestamp="09:42" run={<AgentRun agent="pisa" title="Embedded run" state="working" steps={[{id:'a',label:'Check dispatch',status:'active'}]} />}>Dispatch update.</ChatAssistantMessage>
 <ChatAssistantMessage author="Kyoto" invokedBy="Moe" attributionLabel="Requested by Noor">Custom attribution.</ChatAssistantMessage>
 <ChatAssistantMessage author="بيزا" invokedBy="مو" locale="ar">تحديث الشحن.</ChatAssistantMessage>
 <ChatStep name="Giza" invokedBy="Noor" reply="Stock update." run={<AgentRun agent="giza" title="Stock check" state="failed" steps={[]} error="Local connector unavailable."/>}/>
 <ChatStep name="Petra" reply="Plain step." />
 </section>
 <section aria-label="Streaming guard"><h2>Streaming guard</h2><button onClick={()=>setStreaming(v=>!v)}>Toggle streaming</button><TensquadsRenderer stream={fixture} isStreaming={streaming} onAction={event=>setEvents(v=>[...v,event])}/><output id="events">{JSON.stringify(events)}</output></section>
 <section aria-label="Action turn"><h2>Action turn</h2><button onClick={()=>setAllow(v=>!v)}>Allow action: {String(allow)}</button><ChatReply reply={'```openui\n'+fixture+'\n```'} isStreaming={chat.busy} onAction={(event,id)=>chat.act(event,'test/'+id)} locked={id=>chat.locked.has('test/'+id)}/><output id="turns">{JSON.stringify(chat.turns)}</output></section>
 <section aria-label="Disabled actions"><h2>Disabled actions</h2><AgentRun agent="pisa" title="Disabled run" state="done" steps={[]} disabled action={{label:'Blocked primary'}} secondaryAction={{label:'Blocked secondary'}}/><AgentRun agent="pisa" title="Individual disable" state="done" steps={[]} action={{label:'Blocked item',disabled:true}} /></section>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
