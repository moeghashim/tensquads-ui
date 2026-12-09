import React, {useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {createAgent} from '@ui-sdk/react/agent';
import '../packages/ui/src/openui/registry.ts';
import {TensquadsRenderer} from '../packages/ui/src/openui/TensquadsRenderer.tsx';
import * as UI from '../packages/ui/src/react/index.ts';
import {DEFAULT_PALETTE_SECTIONS} from '../packages/ui/src/react/Palette/Palette.tsx';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import '../packages/ui/src/styles/base.css';
const fixtures=import.meta.glob('../packages/ui/src/react/*/*.fixture.*.txt',{query:'?raw',import:'default',eager:true});
const graph={nodes:[{id:'a',kind:'start',title:'Start',position:{x:20,y:20}},{id:'b',kind:'agent',title:'Review order',position:{x:280,y:20}},{id:'c',kind:'agent',title:'Order review',position:{x:280,y:160}},{id:'d',kind:'end',title:'Finish',position:{x:540,y:20}}],edges:[{id:'ab',from:'a',to:'b'}]};
const qa:any={events:[],seen:[],errors:[],allow:true,pending:false};
qa.defaultAgent=createAgent();
qa.agent=createAgent({allow:step=>{qa.seen.push(step);if(qa.pending&&step.confirm)return new Promise(resolve=>qa.resolve=resolve);return !step.confirm||qa.allow;}});
const event=(type,...args)=>{qa.events.push({type,args});qa.refresh?.();};
document.addEventListener('tensquads:menu-action',(e:any)=>event('menu',e.detail));
let renderApp:any;
qa.show=async(mode='canvas',locale='en',fixture='')=>{qa.events=[];qa.seen=[];qa.errors=[];qa.ready=false;qa.pending=false;qa.resolve=undefined;document.documentElement.dir=locale==='ar'?'rtl':'ltr';renderApp({mode,locale,fixture,key:Date.now()});await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));};
qa.fixtures=Object.keys(fixtures);
qa.snapshot=()=>qa.agent.snapshot().filter(e=>!e.offPage&&e.component!=='more');
qa.act=async(step,approved=true)=>{const result=await (approved?qa.agent:qa.defaultAgent).act({steps:[step]});qa.last=result;qa.refresh?.();return result;};
function App(){const [view,setView]=useState({mode:'canvas',locale:'en',fixture:'',key:0});renderApp=setView;const [tick,setTick]=useState(0);qa.refresh=()=>setTick(t=>t+1);return <><h1>Agent-ready components · live disposable host</h1><p>Synthetic refund, catalog and workflow data. Real React components and UI SDK agent bridge.</p><Surface key={view.key} {...view}/><h2>Observed host events and confirmation steps</h2><pre id="events">{JSON.stringify({events:qa.events,steps:qa.seen.map(s=>({action:s.action,confirm:s.confirm})),last:qa.last},null,2)}</pre></>}
function Surface({mode,locale,fixture}){const [g,setG]=useState(graph);const [sel,setSel]=useState({nodes:[],edges:[]});const [rows,setRows]=useState([{id:'p1',name:'Leather Jacket',price:420}]);qa.setSelection=setSel;qa.state=()=>({graph:g,selection:sel,rows});useEffect(()=>{qa.ready=true;},[]);const ar=locale==='ar';
if(mode==='fixture'){const stream=fixtures[fixture] as string;return <div id="surface">{fixture.includes('/ChatReply/')?<UI.ChatReply reply={stream} locale={locale} onError={e=>qa.errors=e}/>:<TensquadsRenderer stream={stream} locale={locale} onError={e=>{qa.errors=e;qa.rendered=true}}/>}</div>}
if(mode==='approval')return <UI.ApprovalCard locale={locale} request={{approvalId:'ap1',action:'refund',content:'Refund order #1042',contentHash:'hash',rule:'refund_limit',limit:100000000,amount:42000000,bot:'bot1',taskId:'T-1042'}} actionLabels={{refund:ar?'إصدار استرداد':'Issue refund'}} onDecision={x=>event('decision',x)}/>;
if(mode==='canvas')return <><div style={{height:420}}><UI.Canvas graph={g} selection={sel} onSelectionChange={setSel} label="Support flow" locale={locale} onNodeMove={(id,p,d)=>{event('move',id,p,d.source);setG(g=>({...g,nodes:g.nodes.map(n=>n.id===id?{...n,position:p}:n)}))}} onConnect={(c,d)=>{event('connect',c,d.source);setG(g=>({...g,edges:[...g.edges,{id:'new-edge',...c}]}))}} onDelete={(target,d)=>{event('delete',target,d.source);setG(g=>({...g,nodes:g.nodes.filter(n=>!target.nodes.includes(n.id)),edges:g.edges.filter(e=>!target.edges.includes(e.id)&&!target.nodes.includes(e.from)&&!target.nodes.includes(e.to))}))}}/></div><UI.Palette label="Node palette" sections={DEFAULT_PALETTE_SECTIONS[locale]} onInsert={(kind,d)=>event('insert',kind,d)}/></>;
if(mode==='inspector')return <UI.Inspector title="Review order" description="Agent step" fields={[]} onDelete={()=>event('inspector-delete')}/>;
if(mode==='workflow')return <UI.WorkflowCard name="Order review" status="live" meta="Updated today" stats={[{label:'Runs',value:'120'},{label:'Pass',value:'98%'},{label:'Last',value:'2m'}]} graph={graph} href="#workflow" onAction={a=>event('workflow',a)}/>;
if(mode==='table')return <UI.RecordTable aria-label="Catalog" data={rows} getRowId={r=>r.id} columns={[{id:'name',header:'Product',type:'text',accessor:r=>r.name,editable:true},{id:'price',header:'Price',type:'currency',currency:'SAR',accessor:r=>r.price,editable:true}]} defaultSelection={['p1']} onCellCommit={v=>event('commit',v)} selectionBar={({rowIds})=><UI.Button data-agent-confirm="Delete 1 products" onClick={()=>event('bulk-delete',rowIds)}>Delete selected</UI.Button>} rowMenu={({rowIds})=><UI.MenuItem data-agent-confirm="Delete 1 product" onSelect={()=>event('row-delete',rowIds)}>Delete product</UI.MenuItem>}/>;
if(mode==='menu')return <TensquadsRenderer stream={'root = Menu("Row actions", [{ label: "Archive", value: "archive", danger: true }])'}/>;
if(mode==='dialog')return <TensquadsRenderer stream={'root = Dialog("Review", "Delete draft", "Review this draft.", "This cannot be undone.", "Cancel", "Delete forever", true)'}/>;
if(mode==='split')return <UI.SplitButton label="Publish" menuLabel="Publish options" items={[{value:'delete',label:'Delete draft',destructive:true}]} onAction={v=>event('split',v)}/>;
if(mode==='bulk')return <UI.BulkGeneration title="Product descriptions" instruction="Two short sentences." agent="rio" defaultStatus="review" rows={[{id:'r1',name:'Jacket',status:'done'}]} onApply={()=>event('apply')}/>;
if(mode==='chat')return <UI.Chat aria-label="Squad chat"><UI.OwnerMessageView messages={[{seq:1,at:'2026-12-09T12:00:00Z',type:'question',questionId:'q9',text:'Choose a shipping partner',options:['Aramex','SMSA']}]} onCommand={c=>event('answer',c)}/><UI.ChatComposer onSend={s=>event('send',s)}/></UI.Chat>;
if(mode==='avatar')return <><UI.Avatar alt="Moe" initials="MG" presence="online"/><UI.Avatar alt="ليلى" initials="ل" locale="ar" presence="away"/><UI.Avatar alt="Custom" initials="C" presence="online" presenceLabel="Available for review"/><UI.Avatar squadmate="petra" presence="offline"/></>;
return null;}
window.qa=qa;createRoot(document.getElementById('root')!).render(<App/>);
