import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TensquadsRenderer } from '../packages/ui/src/openui/index.ts';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import enFixture from '../packages/ui/src/react/WebsiteBuildFrame/WebsiteBuildFrame.fixture.en.txt?raw';
import arFixture from '../packages/ui/src/react/WebsiteBuildFrame/WebsiteBuildFrame.fixture.ar.txt?raw';
const styles = document.createElement('style');
styles.textContent = 'body{margin:24px;font-family:var(--ts-font-sans);background:var(--ts-bg);color:var(--ts-text)}textarea{width:100%;height:100px}header{margin-block-end:24px}button,select{margin:8px;padding:8px}[data-openui-devtools-root]{display:none}';
document.head.append(styles);
function Host(){
 const [stream,setStream]=useState('');
 const [draft,setDraft]=useState('');
 const [streaming,setStreaming]=useState(true);
 const [locale,setLocale]=useState('en');
 const [errors,setErrors]=useState([]);
 return h('main',null,
  h('header',null,h('h1',null,'WebsiteBuildFrame — local stream host'),h('p',null,'Demo data · real TensquadsRenderer · synthetic OpenUI chunks'),
   h('label',null,'Stream input',h('textarea',{'aria-label':'Stream input',value:draft,onChange:e=>setDraft(e.target.value)})),
   h('button',{onClick:()=>setStream(draft)},'Apply chunk'),
   h('label',null,h('input',{type:'checkbox',checked:streaming,onChange:e=>setStreaming(e.target.checked)}),'Streaming'),
   h('label',null,'Page locale',h('select',{'aria-label':'Page locale',value:locale,onChange:e=>{setLocale(e.target.value);document.documentElement.lang=e.target.value;document.documentElement.dir=e.target.value==='ar'?'rtl':'ltr';}},h('option',{value:'en'},'English'),h('option',{value:'ar'},'Arabic'))),
   h('button',{onClick:()=>{setDraft(enFixture);setStream(enFixture);setStreaming(false);}},'English fixture'),
   h('button',{onClick:()=>{setDraft(arFixture);setStream(arFixture);setStreaming(false);}},'Arabic fixture'),
   h('output',{'aria-label':'Renderer errors'},JSON.stringify(errors))
  ),
  h(TensquadsRenderer,{stream,locale,isStreaming:streaming,onError:setErrors})
 );
}
createRoot(document.getElementById('root')).render(h(Host));
