import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ScatterPlot} from '../packages/ui/src/react/ScatterPlot/ScatterPlot';
import '../packages/ui/src/fonts.css';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/base.css';
import '../packages/ui/src/styles/styles.css';
const points = [{id:'high',label:'High',x:50,y:5,detail:'High detail'},{id:'low',label:'Low',x:10,y:1,detail:'Low detail'}];
function App(){
 const [selected,setSelected]=useState<string|null>('low');
 const [last,setLast]=useState('none');
 return <main style={{padding:16,display:'grid',gap:32}}>
 <h1>ScatterPlot live validation</h1>
 <section><h2>Controlled host</h2><button onClick={()=>setSelected('high')}>Host selects High</button><button onClick={()=>setSelected(null)}>Host clears selection</button><output aria-label="Host selection">{selected??'none'}</output><ScatterPlot points={points} label="Controlled" xLabel="Price" yLabel="Rating" selectedId={selected} onSelectedChange={setSelected} xDomain={[0,60]} yDomain={[0,6]} highlight={{x:30,y:3,label:'Owner'}} /></section>
 <section><h2>Uncontrolled default domain includes distant owner</h2><output aria-label="Selection callback">{last}</output><ScatterPlot points={points} label="Uncontrolled" xLabel="Price" yLabel="Rating" defaultSelectedId="low" onSelectedChange={setLast} highlight={{x:100,y:10,label:'Distant owner'}} /></section>
 <section><h2>Equal values and degenerate domain fallback</h2><ScatterPlot points={[{id:'single',label:'Single',x:42,y:4.4}]} label="Single value" xLabel="Price" yLabel="Rating" xDomain={[42,42]} yDomain={[5,4]} /></section>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>);
