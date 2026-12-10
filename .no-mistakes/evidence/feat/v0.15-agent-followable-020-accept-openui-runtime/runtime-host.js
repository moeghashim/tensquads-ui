import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ChatReply} from '@tensquads/ui/react';
import {TensquadsRenderer} from '@tensquads/ui/openui';
import '@tensquads/ui/fonts.css';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
import './test-host.css';
const h = React.createElement;
const specs = [
 ['ApprovalCard',['"a1"','"refund"','"Refund order 1042"','"sha256:1"','null','null','null']],
 ['BarChart',['[{label: "Mon", value: 12}, {label: "Tue", value: 24}]','null','null','null']],
 ['BulkGeneration',['"Catalog"','"Rewrite copy"','[{id: "r1", name: "Kettle", status: "done", output: "Updated"}]','"review"','null','null']],
 ['ChatLauncher',['null','null']],
 ['Distribution',['[{label: "Direct", value: 40}, {label: "Search", value: 60}]','null']],
 ['RecordTable',['"Catalog"','[{id: "price", header: "Price", type: "currency", currency: "SAR", currencyInHeader: true}]','[{id: "p1", cells: {price: 120}}]','null']],
 ['Squadmate',['"petra"','"planning"','64']]
];
window.renderErrors=[];
const onError=(errors)=> { if(errors.length) window.renderErrors.push(errors); };
function App(){
 const [locale,setLocale]=useState('default');
 const [override,setOverride]=useState('inherit');
 const [program,setProgram]=useState('root = Badge("Ready", "success")');
 const props=locale==='default'?{}:{locale};
 const select=(label,value,set,values)=>h('label',null,label,' ',h('select',{'aria-label':label,value,onChange:e=>set(e.target.value)},values.map(v=>h('option',{key:v,value:v},v))));
 return h('main',{dir:locale==='ar'?'rtl':'ltr',lang:locale==='ar'?'ar':'en'},
 h('h1',null,'OpenUI runtime acceptance'),
 h('p',null,'Disposable local host • synthetic chat replies • real published package entries'),
 h('header',null,select('Chat locale',locale,setLocale,['default','en','ar']),select('Component locale',override,setOverride,['inherit','en','ar','null'])),
 h('div',{className:'grid'},specs.map(([name,args])=>{
 const a=override==='inherit'?args.slice(0,name==='ChatLauncher'?0:name==='BarChart'?1:name==='Distribution'?1:name==='RecordTable'?3:name==='BulkGeneration'?3:name==='Squadmate'?2:4):[...args,override==='null'?'null':JSON.stringify(override)];
 const stream=`root = ${name}(${a.join(', ')})`;
 return h('section',{key:name,'aria-label':name},h('h2',null,name),h('code',null,stream),h(ChatReply,{...props,reply:'```openui\n'+stream+'\n```',onError}));
 })),
 h('section',{'aria-label':'Root program'},h('h2',null,'Registered root program'),h('textarea',{'aria-label':'OpenUI program',value:program,onChange:e=>setProgram(e.target.value)}),h(TensquadsRenderer,{...props,stream:program,onError}))
 );
}
createRoot(document.getElementById('root')).render(h(App));
