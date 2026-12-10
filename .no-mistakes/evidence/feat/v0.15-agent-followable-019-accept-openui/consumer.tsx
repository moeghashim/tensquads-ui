import React, {useState, useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import {TensquadsRenderer} from '@tensquads/ui/openui';
import '@tensquads/ui/fonts.css';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
function App() {
 const [stream, setStream] = useState('root = Badge("Ready", "success")');
 const [locale, setLocale] = useState('en');
 const [errors, setErrors] = useState([]);
 const report = useCallback((value) => setErrors(value), []);
 return <main lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} style={{padding:32,maxWidth:900}}>
 <h1>OpenUI documented consumer</h1><label>Locale<select value={locale} onChange={e=>setLocale(e.target.value)}><option>en</option><option>ar</option></select></label>
 <label style={{display:'block'}}>OpenUI program<textarea aria-label="OpenUI program" style={{width:'100%',height:100}} value={stream} onChange={e=>setStream(e.target.value)}/></label>
 <output aria-label="Renderer errors">{JSON.stringify(errors)}</output>
 <section aria-label="Rendered result" style={{marginBlock:24}}><TensquadsRenderer stream={stream} locale={locale} onError={report}/></section>
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
