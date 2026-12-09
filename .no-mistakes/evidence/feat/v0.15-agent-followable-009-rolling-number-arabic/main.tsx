import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RollingNumber, StatTile} from '@tensquads/ui/react';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
function App(){
 const [next,setNext]=useState(false);
 const locale=new URLSearchParams(location.search).get('locale')==='en'?'en':'ar';
 const intl=locale==='ar'?'ar-EG-u-nu-arab':'en-US';
 document.documentElement.lang=locale; document.documentElement.dir=locale==='ar'?'rtl':'ltr';
 const time=new Intl.DateTimeFormat(intl,{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'UTC'});
 const date=(hour:number,minute=0)=>new Date(Date.UTC(2026,0,1,hour,minute));
 const number=new Intl.NumberFormat(intl);
 const value=next?25946.75:14820.5;
 const cases=[
 ['time',time.format(next?date(2,30):date(1))],
 ['prefixed-time',(locale==='ar'?'بعد ':'After ')+time.format(next?date(2,30):date(1))],
 ['time-range',time.formatRange(next?date(14):date(6),next?date(17):date(8))],
 ['number-range',number.formatRange(next?120:100,next?300:250)],
 ['currency',new Intl.NumberFormat(intl,{style:'currency',currency:'SAR'}).format(value)],
 ['percent',new Intl.NumberFormat(intl,{style:'percent'}).format(next?.58:.43)],
 ['grouped',number.format(value)],
 ];
 return <main style={{padding:24,maxWidth:1100,margin:'auto'}}><h1>Rolling digits — {locale}</h1><p>Static Intl reference and live component</p><button onClick={()=>setNext(!next)}>Update values</button><div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:16,marginTop:16}}>{cases.map(([kind,text])=><section key={kind} data-case={kind}><div className="reference" style={{fontSize:28}}>{text}</div><StatTile label={kind} value={text}/></section>)}<section data-case="persian"><div className="reference" style={{fontSize:28}}>{new Intl.NumberFormat(intl,{numberingSystem:'arabext'}).format(value)}</div><h2>Persian digits / Arabic separators</h2><RollingNumber value={value} locale={locale} format={{numberingSystem:'arabext'}} style={{fontSize:28}}/></section></div></main>
}
createRoot(document.getElementById('root')!).render(<App/>);
