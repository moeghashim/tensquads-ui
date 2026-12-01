import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button, DataTable, StatTile, SegmentedControl, SegmentedControlItem, SegmentedControlIndicator, ThemeToggle, BarChart, Bars, Distribution, ChatReply} from '../packages/ui/src/react/index';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
function App(){
 const [reverse,sort]=useState(false), [pending,load]=useState(false), [theme,setTheme]=useState<'light'|'dark'>('light'), [updated,update]=useState(false), [reply,setReply]=useState('');
 const ar=new URLSearchParams(location.search).has('ar'); document.documentElement.dir=ar?'rtl':'ltr'; document.documentElement.lang=ar?'ar':'en'; document.documentElement.dataset.theme=theme;
 return <main style={{maxWidth:850,margin:'40px auto',padding:24}}>
 <h1>Existing component motion — local consumer</h1>
 <section><h2>Actions</h2><Button onClick={()=>load(!pending)}>Toggle loading</Button> <Button id="loading" onClick={()=>new Promise(resolve=>setTimeout(resolve,4000))}>Save changes</Button> <ThemeToggle value={theme} onValueChange={setTheme}/></section>
 <section><h2>Selection</h2><SegmentedControl defaultValue="a" aria-label="View"><SegmentedControlIndicator/><SegmentedControlItem value="a">Grid</SegmentedControlItem><SegmentedControlItem value="b">List</SegmentedControlItem></SegmentedControl></section>
 <section><h2>Repeated row reorder</h2><Button onClick={()=>sort(!reverse)}>Reverse sort</Button><DataTable caption="Synthetic stores" columns={[{key:'name',label:'Store'}]} rows={(reverse?['C','B','A']:['A','B','C']).map(id=>({id,cells:{name:id}}))}/></section>
 <section><h2>Metrics</h2><Button onClick={()=>update(!updated)}>Update metrics</Button><StatTile label={ar?'الإيرادات':'Revenue'} value={ar?(updated?'٢٥٬٩٧١':'٢٤٬٨٦٠'):(updated?'$25,971':'$24,860')} series={[1,4,2,8]}/></section>
 <section><h2>Stream resolve</h2><Button onClick={()=>setReply('First streamed paragraph.')}>Stream first chunk</Button><Button onClick={()=>setReply('First streamed paragraph.\n\nSecond streamed paragraph.')}>Stream second chunk</Button><ChatReply reply={reply} isStreaming/></section>
 <div style={{height:900}}>Scroll to reveal the charts</div>
 <section id="charts"><h2>Chart reveals</h2><BarChart points={[{label:'One',value:10},{label:'Two',value:20}]}/><Bars rows={[{label:'One',value:10,display:'10'},{label:'Two',value:20,display:'20'}]}/><Distribution parts={[{label:'One',value:10},{label:'Two',value:20}]}/></section>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
