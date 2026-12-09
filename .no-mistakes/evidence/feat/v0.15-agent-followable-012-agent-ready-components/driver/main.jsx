import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {createAgent} from '@ui-sdk/react/agent';
import * as UI from '@tensquads/ui/react';
import {TensquadsRenderer} from '@tensquads/ui/openui';
import '@tensquads/ui/fonts.css';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';
import fixtures from './fixtures.json';
const {ApprovalCard,Canvas,Palette,DEFAULT_PALETTE_SECTIONS,Inspector,WorkflowCard,RecordTable,Button,MenuItem,SplitButton,BulkGeneration,Chat,ChatComposer,OwnerMessageView,Avatar,ChatReply,AlertDialog,AlertDialogTrigger,AlertDialogPopup,AlertDialogTitle,AlertDialogClose}=UI;
const graph={nodes:[{id:'n1',kind:'start',title:'Start',position:{x:0,y:0}},{id:'n2',kind:'agent',title:'Réview order',position:{x:260,y:0}},{id:'n3',kind:'agent',title:'Order review',position:{x:260,y:140}},{id:'n4',kind:'end',title:'Finish',position:{x:530,y:0}}],edges:[{id:'e1',from:'n1',to:'n2'}]};
const events=[]; const steps=[];
let allowed=false,pending=false,resolveApproval;
const unguarded=createAgent();
const agent=createAgent({allow(step){steps.push(structuredClone(step));if(step.confirm&&pending)return new Promise(r=>{resolveApproval=r});return !step.confirm||allowed;}});
const root=createRoot(document.getElementById('root'));
let serial=0;
const emit=(name,...args)=>{events.push({name,args:args.map(x=>x&&typeof x==='object'?JSON.parse(JSON.stringify(x,(k,v)=>k==='event'?undefined:typeof v==='function'?undefined:v)):x)});document.getElementById('event-output').textContent=JSON.stringify(events,null,2);};
function Flow({locale='en'}){const [g,setG]=useState(structuredClone(graph));return <div style={{height:460}}><Canvas label="Support flow" graph={g} locale={locale} onSelectionChange={(v,d)=>emit('select',v,d)} onNodeMove={(id,p,d)=>{emit('move',id,p,d);setG(g=>({...g,nodes:g.nodes.map(n=>n.id===id?{...n,position:p}:n)}));}} onConnect={(v,d)=>{emit('connect',v,d);setG(g=>({...g,edges:[...g.edges,{id:'e'+(g.edges.length+1),...v}]}));}} onDelete={(v,d)=>{emit('delete',v,d);setG(g=>({...g,nodes:g.nodes.filter(n=>!v.nodes.includes(n.id)),edges:g.edges.filter(e=>!v.edges.includes(e.id)&&!v.nodes.includes(e.from)&&!v.nodes.includes(e.to))}));}} /></div>}
function Table(){const [data,setData]=useState([{id:'p1',name:'Leather Jacket',price:420}]);return <RecordTable aria-label="Catalog" data={data} getRowId={r=>r.id} columns={[{id:'name',header:'Product',type:'text',accessor:r=>r.name,editable:true},{id:'price',header:'Price',type:'currency',currency:'SAR',accessor:r=>r.price,editable:true}]} defaultSelection={['p1']} onCellCommit={(rowId,columnId,value)=>{emit('commit',rowId,columnId,value);setData(d=>d.map(r=>r.id===rowId?{...r,[columnId]:value}:r));}} selectionBar={({rowIds})=><Button data-agent-confirm={`Delete ${rowIds.length} products`} onClick={()=>emit('bulk-delete',rowIds)}>Delete selected</Button>} rowMenu={({rowIds})=><MenuItem data-agent-confirm={`Delete ${rowIds.length} product`} onSelect={()=>emit('row-delete',rowIds)}>Delete product</MenuItem>}/>}
function Content({kind,locale='en',fixture}){
if(kind==='fixture')return fixture.name==='ChatReply'?<ChatReply reply={fixture.stream} locale={locale} onError={e=>emit('render-errors',e)}/>:<TensquadsRenderer stream={fixture.stream} locale={locale} onError={e=>emit('render-errors',e)}/>;
if(kind==='approval')return <ApprovalCard locale={locale} request={{approvalId:'ap-1',action:'refund',content:'Refund order #1042',contentHash:'hash-1',rule:'refund_limit',limit:100000000,amount:42000000,bot:'bot-1',taskId:'T-1042'}} actionLabels={{refund:locale==='ar'?'إصدار استرداد':'Issue refund'}} onDecision={v=>emit('decision',v)}/>;
if(kind==='canvas')return <Flow locale={locale}/>;
if(kind==='palette')return <Palette label="Node palette" sections={DEFAULT_PALETTE_SECTIONS[locale]} onInsert={(kind,d)=>emit('insert',kind,d)}/>;
if(kind==='inspector')return <Inspector title="Review order" description="Agent step" fields={[]} onDelete={()=>emit('inspector-delete')}/>;
if(kind==='workflow')return <WorkflowCard name="Order review" status="live" meta="Updated today" stats={[{label:'Runs',value:'120'},{label:'Pass',value:'98%'},{label:'Last',value:'2m'}]} graph={graph} href="#flow" onAction={v=>emit('workflow-action',v)}/>;
if(kind==='table')return <Table/>;
if(kind==='menu')return <TensquadsRenderer stream={'root = Menu("Row actions", [{ label: "Archive", value: "archive", danger: true }])'}/>;
if(kind==='dialog')return <TensquadsRenderer stream={'root = Dialog("Review", "Delete draft", "Review this draft.", "This cannot be undone.", "Cancel", "Delete forever", true)'}/>;
if(kind==='split')return <SplitButton label="Publish" menuLabel="Publish options" items={[{value:'delete',label:'Delete draft',destructive:true}]} onAction={v=>emit('split-action',v)}/>;
if(kind==='bulk')return <BulkGeneration title="Product descriptions" instruction="Two short sentences." agent="rio" defaultStatus="review" rows={[{id:'r1',name:'Jacket',status:'done'}]} onApply={v=>emit('apply',v)}/>;
if(kind==='chat')return <Chat aria-label="Squad chat"><OwnerMessageView messages={[{seq:1,at:'2026-12-09T12:00:00Z',type:'question',questionId:'q-9',text:'Choose a shipping partner',options:['Aramex','SMSA']}]} onCommand={v=>emit('answer',v)}/><ChatComposer onSend={v=>emit('send',v)}/></Chat>;
if(kind==='avatars')return <div style={{display:'flex',gap:24}}><Avatar alt="Moe" initials="MG" presence="online" locale={locale}/><Avatar src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Crect width='32' height='32' fill='purple'/%3E%3C/svg%3E" alt="Leif" presence="away" presenceLabel="In a meeting" locale={locale}/><Avatar squadmate="petra" presence="online" locale={locale}/></div>;
return <div>Ready</div>;
}
window.live={agent,unguarded,events,steps,fixtures,UI,render(kind,locale='en',fixture){events.length=0;steps.length=0;allowed=false;pending=false;resolveApproval=undefined;document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';flushSync(()=>root.render(<main key={++serial} style={{padding:24,maxWidth:1100,margin:'0 auto'}}><h1>Agent contract: {kind} ({locale})</h1><Content kind={kind} locale={locale} fixture={fixture}/><h2>Host events</h2><pre id="event-output" style={{whiteSpace:'pre-wrap'}}>[]</pre></main>));},allow(v=true){allowed=v},waitForApproval(){pending=true;},approve(){pending=false;resolveApproval(true)},snapshot(){return agent.snapshot().filter(e=>!e.offPage&&e.component!=='more')}};
document.addEventListener('tensquads:menu-action',e=>emit('menu-action',e.detail));
window.live.render('ready');
