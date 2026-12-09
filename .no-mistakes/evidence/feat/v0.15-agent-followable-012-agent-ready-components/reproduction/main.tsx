import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {createAgent} from '@ui-sdk/react/agent';
import '../../packages/ui/src/openui/registry.js';
import {ChatReply} from '../../packages/ui/src/react/ChatReply/ChatReply.js';
import {TensquadsRenderer} from '../../packages/ui/src/openui/TensquadsRenderer.js';
import {Canvas} from '../../packages/ui/src/react/Canvas/Canvas.js';
import {Palette,DEFAULT_PALETTE_SECTIONS} from '../../packages/ui/src/react/Palette/Palette.js';
import {Avatar} from '../../packages/ui/src/react/Avatar/Avatar.js';
import {ApprovalCard} from '../../packages/ui/src/react/ApprovalCard/ApprovalCard.js';
import {Inspector} from '../../packages/ui/src/react/Inspector/Inspector.js';
import {WorkflowCard} from '../../packages/ui/src/react/WorkflowCard/WorkflowCard.js';
import {RecordTable} from '../../packages/ui/src/react/RecordTable/RecordTable.js';
import {Button} from '../../packages/ui/src/react/Button/Button.js';
import {MenuItem} from '../../packages/ui/src/react/Menu/Menu.js';
import {SplitButton} from '../../packages/ui/src/react/SplitButton/SplitButton.js';
import {BulkGeneration} from '../../packages/ui/src/react/BulkGeneration/BulkGeneration.js';
import {Chat,ChatComposer} from '../../packages/ui/src/react/Chat/Chat.js';
import {OwnerMessageView} from '../../packages/ui/src/react/OwnerMessage/OwnerMessage.js';
import '../../packages/ui/src/tokens/tokens.css';
import '../../packages/ui/src/styles/base.css';
import '../../packages/ui/src/styles/styles.css';
const w=window as any;
w.events=[];w.seen=[];w.errors=[];w.allow=false;w.pending=false;
const record=(type:string,...args:any[])=>w.events.push({type,args:args.map(a=>a?.source?{source:a.source}:a)});
w.agent=createAgent({allow:(step:any)=>{w.seen.push(step);if(step.confirm&&w.pending)return new Promise(resolve=>w.resolve=resolve);return !step.confirm||w.allow;}});
w.defaultAgent=createAgent();
const fixtures=import.meta.glob('../../packages/ui/src/react/**/*.fixture.*.txt',{query:'?raw',import:'default',eager:true});
w.fixtures=Object.keys(fixtures);
const initial={nodes:[{id:'n1',kind:'start',title:'Start',position:{x:20,y:40}},{id:'n2',kind:'agent',title:'Réview order',position:{x:290,y:40}},{id:'n3',kind:'agent',title:'Order review',position:{x:290,y:210}},{id:'n4',kind:'end',title:'Finish',position:{x:560,y:40}}],edges:[{id:'e1',from:'n1',to:'n2'}]};
const root=createRoot(document.getElementById('root')!);
function App({mode='canvas',locale='en',fixture='',decision='approve'}:any){
 const [graph,setGraph]=useState<any>(structuredClone(initial));const [selection,setSelection]=useState<any>({nodes:[],edges:[]});const [rows,setRows]=useState([{id:'p1',name:'Leather Jacket',price:420}]);
 w.changeSelection=(v:any)=>flushSync(()=>setSelection(v));w.graph=graph;w.selection=selection;
 const remove=(v:any,d:any)=>{record('delete',v,d);setGraph((g:any)=>({...g,nodes:g.nodes.filter((n:any)=>!v.nodes.includes(n.id)),edges:g.edges.filter((e:any)=>!v.edges.includes(e.id)&&!v.nodes.includes(e.from)&&!v.nodes.includes(e.to))}));setSelection({nodes:[],edges:[]});};
 const request={approvalId:'ap-1',action:'refund',content:'Refund order #1042',contentHash:'hash-1',rule:'refund_limit',limit:100000000,amount:42000000,bot:'bot-1',taskId:'T-1042'};
 return <main dir={locale==='ar'?'rtl':'ltr'} style={{padding:24}}><h1>Task 012 · {mode} · {locale}</h1>
 {mode==='canvas'&&<><div style={{height:420,position:'relative'}}><Canvas graph={graph} label="Support flow" locale={locale} selection={selection} onSelectionChange={setSelection} onNodeMove={(id,pos,d)=>{record('move',id,pos,d);setGraph((g:any)=>({...g,nodes:g.nodes.map((n:any)=>n.id===id?{...n,position:pos}:n)}));}} onConnect={(edge,d)=>{record('connect',edge,d);setGraph((g:any)=>({...g,edges:[...g.edges,{id:'e'+(g.edges.length+1),...edge}]}));}} onDelete={remove}/></div><Palette label="Node palette" sections={DEFAULT_PALETTE_SECTIONS[locale]} onInsert={(kind,d)=>{record('insert',kind,d);setGraph((g:any)=>({...g,nodes:[...g.nodes,{id:'new'+g.nodes.length,kind,title:'Inserted '+kind,position:{x:40,y:300}}]}));}}/></>}
 {mode==='approval'&&<ApprovalCard locale={locale} request={request} actionLabels={{refund:locale==='ar'?'إصدار استرداد':'Issue refund'}} onDecision={(c)=>record('decision',c)}/>}
 {mode==='inspector'&&<Inspector title="Review order" description="Agent step" fields={[]} locale={locale} onDelete={()=>record('inspector-delete')}/>}
 {mode==='workflow'&&<WorkflowCard name="Order review" status="live" meta="Updated today" stats={[{label:'Runs',value:'120'},{label:'Pass',value:'98%'},{label:'Last',value:'2m'}]} graph={initial} href="#" onAction={(v)=>record('workflow',v)}/>}
 {mode==='table'&&<RecordTable aria-label="Catalog" data={rows} getRowId={r=>r.id} columns={[{id:'name',header:'Product',type:'text',accessor:r=>r.name,editable:true},{id:'price',header:'Price',type:'currency',currency:'SAR',accessor:r=>r.price,editable:true}]} defaultSelection={['p1']} onCellCommit={(rowId,columnId,value)=>{record('commit',rowId,columnId,value);setRows(r=>r.map(x=>x.id===rowId?{...x,[columnId]:value}:x));}} selectionBar={({rowIds})=><Button data-agent-confirm="Delete 1 products" onClick={()=>{record('bulk-delete',rowIds);setRows([]);}}>Delete selected</Button>} rowMenu={({rowIds})=><MenuItem data-agent-confirm="Delete 1 product" onSelect={()=>{record('row-delete',rowIds);setRows([]);}}>Delete product</MenuItem>}/>}
 {mode==='menu'&&<TensquadsRenderer stream={'root = Menu("Row actions", [{ label: "Archive", value: "archive", danger: true }])'}/>}
 {mode==='dialog'&&<TensquadsRenderer stream={'root = Dialog("Review", "Delete draft", "Review this draft.", "This cannot be undone.", "Cancel", "Delete forever", true)'}/>}
 {mode==='split'&&<SplitButton label="Publish" menuLabel="Publish options" items={[{value:'delete',label:'Delete draft',destructive:true}]} onAction={(v)=>record('split',v)}/>}
 {mode==='bulk'&&<BulkGeneration title="Product descriptions" instruction="Two short sentences." agent="rio" defaultStatus="review" rows={[{id:'r1',name:'Jacket',status:'done'}]} onApply={(v)=>record('apply',v)}/>}
 {mode==='chat'&&<Chat aria-label="Squad chat"><OwnerMessageView messages={[{seq:1,at:'2026-12-09T12:00:00Z',type:'question',questionId:'q-9',text:'Choose a shipping partner',options:['Aramex','SMSA']}]} onCommand={(v)=>record('answer',v)}/><ChatComposer onSend={(v)=>record('send',v)}/></Chat>}
 {mode==='avatars'&&<><Avatar alt="Moe" initials="MG" presence="online"/><Avatar alt="سارة" initials="س" presence="away" locale="ar"/><Avatar alt="Alex" initials="AL" presence="online" presenceLabel="Available now"/></>}
 {mode==='fixture'&&fixture.includes('/ChatReply/')?<ChatReply reply={fixtures[fixture] as string} locale={locale} onError={(e)=>w.errors.push(String(e))}/>:mode==='fixture'&&<TensquadsRenderer stream={fixtures[fixture] as string} locale={locale} onError={(e)=>w.errors.push(String(e))}/>}
 <h2>Host state</h2><pre id="state">{JSON.stringify({graph,selection,rows},null,2)}</pre></main>;
}
w.mount=(opts:any)=>{w.events=[];w.seen=[];w.errors=[];w.allow=false;w.pending=false;flushSync(()=>root.render(<App key={Math.random()} {...opts}/>));};
for(const type of ['tensquads:menu-action','tensquads:dialog-action'])document.addEventListener(type,e=>record(type,(e as CustomEvent).detail));
w.mount({});
