import React, {useState, useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import {TensquadsRenderer} from '@tensquads/ui/openui';
import {ChatReply} from '@tensquads/ui/react';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
import '@tensquads/ui/fonts.css';
function App(){
 const [draft,setDraft]=useState('root = Badge("Ready", null)');
 const [active,setActive]=useState(draft);
 const [mode,setMode]=useState('ui');
 const [locale,setLocale]=useState('en');
 const [errors,setErrors]=useState<unknown[]>([]);
 const [events,setEvents]=useState<unknown[]>([]);
 const onError=useCallback((e:unknown[])=>{setErrors(e);setEvents(old=>[...old,e])},[]);
 return <main style={{maxWidth:900,margin:'32px auto',padding:24}}>
 <h1>OpenUI consumer verification</h1><p>Disposable local consumer · synthetic data</p>
 <label>Reply format <select aria-label="Reply format" value={mode} onChange={e=>setMode(e.target.value)}><option value="ui">OpenUI</option><option value="chat">ChatReply</option></select></label>
 <label>Locale <select aria-label="Locale" value={locale} onChange={e=>setLocale(e.target.value)}><option>en</option><option>ar</option></select></label>
 <label style={{display:'block'}}>Program<textarea aria-label="Program" style={{display:'block',width:'100%',height:130}} value={draft} onChange={e=>setDraft(e.target.value)}/></label>
 <button onClick={()=>setActive(draft)}>Render</button>
 <button onClick={async()=>{const r=await fetch('http://127.0.0.1:5198/reply?mode='+mode);const reader=r.body!.getReader();const decoder=new TextDecoder();let s='';while(true){const {done,value}=await reader.read();if(done)break;s+=decoder.decode(value,{stream:true});setActive(s)}s+=decoder.decode();setActive(s)}}>Stream local provider</button>
 <section aria-label="Rendered reply" dir={locale==='ar'?'rtl':'ltr'} style={{marginBlock:28}}>
 {mode==='ui'?<TensquadsRenderer stream={active} locale={locale as 'en'|'ar'} onError={onError}/>:<ChatReply reply={active} locale={locale as 'en'|'ar'} onError={onError}/>}
 </section><h2>Consumer error state</h2><pre role="status" aria-label="Errors">{JSON.stringify(errors,null,2)}</pre>
 <details><summary>Callback history</summary><pre aria-label="Callback history">{JSON.stringify(events)}</pre></details>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>);
