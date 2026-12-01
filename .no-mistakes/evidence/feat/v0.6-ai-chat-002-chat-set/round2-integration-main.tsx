import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ChatReply, Feedback, Citation, CitationList, Suggestions, StarterCards, BranchSwitcher, BranchSwitcherContent} from '../../packages/ui/src/react/index';
import {TensquadsRenderer} from '../../packages/ui/src/openui/index';
import '../../packages/ui/src/tokens/tokens.css';
import '../../packages/ui/src/styles/styles.css';
import '../../packages/ui/src/fonts.css';
const pending:any[]=[];
(window as any).settle=(index:number, reject=false)=>reject?pending[index].reject(new Error('Synthetic offline')):pending[index].resolve();
function App(){
 const [value,setValue]=useState<any>('down'); const [accept,setAccept]=useState(true); const [sent,setSent]=useState<string[]>([]); const [actions,setActions]=useState<any[]>([]); const [streaming,setStreaming]=useState(false); const [locked,setLocked]=useState(false);
 const submit=(note:string)=>{setSent(x=>[...x,note]);return new Promise<void>((resolve,reject)=>pending.push({resolve,reject}));};
 return <div style={{maxWidth:760,margin:'32px auto',padding:24}}><h1>Chat set integration — synthetic local host</h1>
 <section aria-label="Controlled feedback"><h2>Controlled rating and delayed note submission</h2><button onClick={()=>setValue('down')}>Host down</button><button onClick={()=>setValue('up')}>Host up</button><button onClick={()=>setValue(null)}>Host clear</button><button onClick={()=>setAccept(x=>!x)}>Toggle host acceptance</button><Feedback value={value} onValueChange={next=>accept&&setValue(next)} onNoteSubmit={submit}/><pre data-testid="sent">{JSON.stringify(sent)}</pre></section>
 <section aria-label="OpenUI integration"><h2>OpenUI prompt actions</h2><button onClick={()=>setStreaming(x=>!x)}>Toggle streaming</button><button onClick={()=>setLocked(x=>!x)}>Toggle locked</button>{['Suggestions([{label:"Review stock",prompt:"Check Riyadh stock"}])','StarterCards([{title:"Review revenue",description:"Synthetic store",prompt:"Compare weekly revenue",icon:"bar-chart"}])'].map((s,i)=><ChatReply key={i} reply={'```openui\nroot = '+s+'\n```'} isStreaming={streaming} locked={locked} onAction={e=>{setActions(x=>[...x,e]);return false;}}/>)}<pre data-testid="actions">{JSON.stringify(actions)}</pre></section>
 <section aria-label="Unsafe citation"><h2>Unsafe source destination</h2><Citation index={9} title="Unsafe source" excerpt="Untrusted destination" href="javascript:alert('unsafe')"/><CitationList sources={[{index:9,title:'Unsafe list source',href:'javascript:alert(1)'}]}/></section>
 <section aria-label="Disabled prompts"><Suggestions disabled items={['Disabled suggestion']}/><StarterCards disabled items={[{title:'Disabled starter'}]}/><BranchSwitcher disabled total={3} defaultValue={2}/></section>
 <section aria-label="Motion"><BranchSwitcherContent branchKey={value} direction="next">Current rating: {String(value)}</BranchSwitcherContent></section>
 </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
