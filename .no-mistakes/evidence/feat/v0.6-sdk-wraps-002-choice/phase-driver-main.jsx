import React from 'react';
import {createRoot} from 'react-dom/client';
import {TensquadsRenderer} from '../packages/ui/src/openui/index.ts';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const root=createRoot(document.getElementById('root'));
window.mount=(stream,locale='en',streaming=false)=>{
 document.documentElement.lang=locale;
 document.documentElement.dir=locale==='ar'?'rtl':'ltr';
 window.events=[];
 root.render(<div style={{maxWidth:600,padding:24}}><h1>Choice form · {locale}</h1><TensquadsRenderer key={stream+locale+streaming} stream={stream} locale={locale} isStreaming={streaming} onAction={event=>{window.events.push(event);document.getElementById('payload').textContent=JSON.stringify(event,null,2)}}/><pre id="payload" style={{whiteSpace:'pre-wrap'}}/></div>);
};
window.ready=true;
