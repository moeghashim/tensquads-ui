import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createAgent } from '@ui-sdk/react/agent';
import { Accordion,AccordionItem,AccordionHeader,AccordionTrigger,AccordionPanel,Input,Canvas } from '@tensquads/ui/react';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
window.agent = createAgent();
window.events=[];
function App(){
 const [mode,setMode]=useState('accept');
 const [graph,setGraph]=useState({nodes:[{id:'start',kind:'start',title:'Start',position:{x:0,y:0}},{id:'branch',kind:'classify',title:'Branch',branches:['A','B'],position:{x:250,y:0}},{id:'end',kind:'end',title:'End',position:{x:500,y:0}}],edges:[{id:'edge',from:'start',to:'end'}]});
 const record=(type,value,details)=>{window.events.push({type,value,source:details.source});if(mode==='cancel')details.cancel();};
 return <main style={{padding:24}}><h1>Beta.25 local consumer</h1><Accordion aria-label="Project settings"><AccordionItem value="details"><AccordionHeader><AccordionTrigger>Project details</AccordionTrigger></AccordionHeader><AccordionPanel><Input aria-label="Project name" defaultValue="Apollo"/></AccordionPanel></AccordionItem></Accordion><label>Host policy <select aria-label="Host policy" value={mode} onChange={e=>setMode(e.target.value)}><option value="accept">Accept</option><option value="cancel">Cancel</option><option value="absent">No callbacks</option></select></label><div style={{height:400,position:'relative'}}><Canvas graph={graph} label="Workflow" mode="pan" onNodeMove={mode==='absent'?undefined:(id,position,details)=>{record('move',{id,position},details);if(mode!=='cancel')setGraph(g=>({...g,nodes:g.nodes.map(n=>n.id===id?{...n,position}:n)}));}} onConnect={mode==='absent'?undefined:(connection,details)=>{record('connect',connection,details);if(mode!=='cancel')setGraph(g=>({...g,edges:[...g.edges,{id:'new-edge',...connection}]}));}}/></div></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
