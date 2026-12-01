import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button,DataTable,StatTile,SegmentedControl,SegmentedControlItem,SegmentedControlIndicator,ChatReply} from '../packages/ui/src/react/index.ts';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const params=new URLSearchParams(location.search);const ar=params.get('locale')==='ar';document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';document.documentElement.dataset.theme=params.get('theme')||'light';
function App(){const [descending,sort]=useState(false); const [value,setValue]=useState(false);const [loading,setLoading]=useState(false);const [reply,setReply]=useState('');const rows=['Alpha','Beta','Gamma'].map(id=>({id,cells:{name:id}}));if(descending) rows.reverse();return <main style={{maxWidth:850,margin:'30px auto',padding:24}}>
<h1>Motion library consumer</h1><section><h2>Loading swap</h2><Button onClick={()=>setLoading(!loading)}>Toggle loading</Button><Button id="loading" onClick={()=>new Promise(resolve=>setTimeout(resolve,1400))}>Save changes</Button></section>
<section><h2>Repeated row sort</h2><Button onClick={()=>sort(!descending)}>Reverse rows</Button><DataTable caption="Synthetic records" columns={[{key:'name',label:'Name'}]} rows={rows}/></section>
<section><h2>Selection</h2><SegmentedControl defaultValue="one" aria-label="Period"><SegmentedControlIndicator/><SegmentedControlItem value="one">One</SegmentedControlItem><SegmentedControlItem value="two">Two</SegmentedControlItem><SegmentedControlItem value="three">Three</SegmentedControlItem></SegmentedControl></section>
<section><h2>Metric updates</h2><Button onClick={()=>setValue(!value)}>Update metric</Button><StatTile label="Revenue" value={ar?(value?'٢٬٣٤٥':'١٬٢٣٤'):(value?'$2,345':'$1,234')} series={[3,7,4,9]}/></section>
<section><h2>Stream resolve</h2><Button onClick={()=>setReply(reply?'':'Hello **world**.\n\nA second paragraph.')}>Stream next chunk</Button><Button onClick={()=>setReply(reply+"\n\nAppended stream chunk.")}>Append chunk</Button><ChatReply reply={reply} isStreaming/></section></main>};
createRoot(document.getElementById('root')!).render(<App/>);
