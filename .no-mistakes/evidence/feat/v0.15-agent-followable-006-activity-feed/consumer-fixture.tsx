import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ActivityFeed, SquadmatePortraits} from '@tensquads/ui/react';
import {TensquadsRenderer} from '@tensquads/ui/openui';
import '@tensquads/ui/fonts.css';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
const longLabel='Reviewingaverylongunbrokensourceidentifierthatmustwrapatmobilewidthwithoutoverflowingthefeedandtheviewport';
function App(){
 const [locale,setLocale]=useState<'en'|'ar'>('en');
 const [count,setCount]=useState(1240);
 const [state,setState]=useState<'running'|'done'>('running');
 const [stream,setStream]=useState('root = ActivityFeed("Streamed research", [{"id":"reviews","label":"Reading customer reviews","state":"running","count":840}], "machu")');
 const [streaming,setStreaming]=useState(true);
 const [errors,setErrors]=useState('');
 return <SquadmatePortraits baseUrl="/portraits"><main style={{padding:16}}>
 <h1>Disposable ActivityFeed consumer</h1>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
 <button onClick={()=>setCount(c=>c+1)}>Increment count</button>
 <button onClick={()=>setState('done')}>Complete review</button>
 <button onClick={()=>setState('running')}>Reset review</button>
 <button onClick={()=>{setLocale(l=>l==='en'?'ar':'en');document.documentElement.dir=locale==='en'?'rtl':'ltr';document.documentElement.lang=locale==='en'?'ar':'en'}}>Switch locale</button>
 </div>
 <ActivityFeed heading="Consumer research" squadmate="machu" locale={locale} steps={[
 {id:'map',label:locale==='ar'?'رصد المنافسين في الحي':'Mapping nearby competitors',state:'done',count:6,countLabel:'places'},
 {id:'reviews',label:locale==='ar'?'قراءة تقييمات العملاء':'Reading customer reviews',state,count,countLabel:locale==='ar'?'تقييمًا':'reviews',detail:'Synthetic local records'},
 {id:'long',label:locale==='ar'?'فحص مصادر البحث والمراجعات التفصيلية لجميع المنافسين المحتملين في المنطقة والبحث عن فرص العمل الجديدة':longLabel,state:state==='done'?'done':'queued'}
 ]}/>
 <h2>Stream controls</h2>
 <label>OpenUI stream<textarea aria-label="OpenUI stream" value={stream} onChange={e=>setStream(e.target.value)} style={{display:'block',width:'100%',minHeight:80}}/></label>
 <label><input type="checkbox" checked={streaming} onChange={e=>setStreaming(e.target.checked)}/>Streaming</label>
 <div aria-label="Stream surface"><TensquadsRenderer stream={stream} locale={locale} isStreaming={streaming} onError={e=>setErrors(JSON.stringify(e))}/></div>
 <output aria-label="Stream errors">{errors}</output>
 </main></SquadmatePortraits>
}
createRoot(document.getElementById('root')!).render(<App/>);
