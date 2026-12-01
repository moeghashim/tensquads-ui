import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Feedback, Citation, Suggestions, StarterCards, BranchSwitcher, BranchSwitcherContent} from '../packages/ui/src/react/index';
import {TensquadsRenderer} from '../packages/ui/src/openui/index';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import enSuggestions from '../packages/ui/src/react/Suggestions/Suggestions.fixture.en.txt?raw';
import arSuggestions from '../packages/ui/src/react/Suggestions/Suggestions.fixture.ar.txt?raw';
import enStarters from '../packages/ui/src/react/StarterCards/StarterCards.fixture.en.txt?raw';
import arStarters from '../packages/ui/src/react/StarterCards/StarterCards.fixture.ar.txt?raw';
const q=new URLSearchParams(location.search), ar=q.get('locale')==='ar', locale=ar?'ar':'en';
document.documentElement.lang=locale;document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.dataset.theme='light';
let resolvePending:()=>void, rejectPending:()=>void;
function Example(){
 const [rating,setRating]=useState<'up'|'down'|null>('down');
 const [accept,setAccept]=useState(true), [mode,setMode]=useState('pending'), [notes,setNotes]=useState<string[]>([]);
 const [busy,setBusy]=useState(false), [locked,setLocked]=useState(false),[events,setEvents]=useState<any[]>([]);
 const [branch,setBranch]=useState(2), [direction,setDirection]=useState<'prev'|'next'>('next');
 const submit=(note:string)=>{setNotes(n=>[...n,note]);if(mode==='throw') throw Error('offline');return new Promise<void>((resolve,reject)=>{resolvePending=resolve;rejectPending=()=>reject(Error('offline'));});};
 return <main style={{padding:24,maxWidth:800,margin:'auto',display:'grid',gap:20}}>
 <h1>Chat set isolated consumer</h1>
 <section aria-label="Host controls"><button onClick={()=>setRating('up')}>Host up</button><button onClick={()=>setRating('down')}>Host down</button><button onClick={()=>setRating(null)}>Host clear</button><button onClick={()=>setAccept(!accept)}>Toggle accept</button><button onClick={()=>resolvePending?.()}>Resolve</button><button onClick={()=>rejectPending?.()}>Reject</button><button onClick={()=>setMode('throw')}>Throw mode</button><button onClick={()=>setMode('pending')}>Pending mode</button></section>
 <section aria-label="Controlled feedback"><Feedback value={rating} onValueChange={accept?setRating:()=>{}} onNoteSubmit={submit} locale={locale}/></section><output aria-label="Notes">{JSON.stringify(notes)}</output>
 <section aria-label="Disabled controls"><Feedback disabled defaultValue="down" onNoteSubmit={submit} locale={locale}/><Suggestions disabled items={['Disabled suggestion']} onSelect={()=>setNotes(['BAD'])}/><StarterCards items={[{title:'Disabled starter',disabled:true}]} onSelect={()=>setNotes(['BAD'])}/><BranchSwitcher total={3} disabled/></section>
 <section aria-label="Unsafe source"><Citation index={9} title="Unsafe source" href="javascript:alert('unsafe')" excerpt="Untrusted link must be omitted"/></section>
 <section aria-label="OpenUI host"><button onClick={()=>setBusy(!busy)}>Toggle streaming</button><button onClick={()=>setLocked(!locked)}>Toggle locked</button>
 <TensquadsRenderer stream={ar?arSuggestions:enSuggestions} locale={locale} isStreaming={busy||locked} onAction={e=>{setEvents(old=>[...old,e]);}}/>
 <TensquadsRenderer stream={ar?arStarters:enStarters} locale={locale} isStreaming={busy||locked} onAction={e=>{setEvents(old=>[...old,e]);}}/>
 <output aria-label="Actions">{JSON.stringify(events)}</output></section>
 <BranchSwitcherContent branchKey={branch} direction={direction}>Version {branch}</BranchSwitcherContent><BranchSwitcher total={3} value={branch} onValueChange={(v,d)=>{setDirection(d.direction);setBranch(v)}}/>
 </main>
}
createRoot(document.getElementById('root')!).render(<Example/>);
