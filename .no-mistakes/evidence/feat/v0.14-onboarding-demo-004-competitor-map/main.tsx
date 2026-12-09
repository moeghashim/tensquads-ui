import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CompetitorMap } from '../packages/ui/src/react/CompetitorMap/CompetitorMap';
import { TensquadsRenderer } from '../packages/ui/src/openui/index';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
const places = [
 { id:'third', number:3, name:'Synthetic Third', position:{x:25,y:65}, details:{facts:[{label:'Fact',value:'Third fact'}]} },
 { id:'first', number:1, name:'Synthetic First', position:{x:30,y:30}, details:{facts:[{label:'Fact',value:'First fact'}]} },
 { id:'second', number:2, name:'Synthetic Second', position:{x:70,y:30}, details:{facts:[{label:'Fact',value:'Second fact'}]} }
];
const spot = {position:{x:50,y:50},label:'Synthetic owner'};
const prefix = `root = CompetitorMap(${JSON.stringify(places)}, ${JSON.stringify(spot)}`;
function App() {
 const [stream, setStream] = useState(prefix);
 const [streaming, setStreaming] = useState(true);
 const [custom, setCustom] = useState(false);
 const [hidden, setHidden] = useState(false);
 return <main style={{maxWidth:600,margin:'24px auto'}}><h1>Demo data: isolated public API</h1>
 <button onClick={()=>{setStream(prefix);setStreaming(true)}}>Start partial stream</button>
 <button onClick={()=>setStream(`${prefix}, null, null`)}>Late null selection</button>
 <button onClick={()=>setStream(`${prefix}, null, "third"`)}>Late third selection</button>
 <button onClick={()=>{setStream(s=>s+')');setStreaming(false)}}>Finish stream</button>
 <button onClick={()=>setStream(s=>s.replace(/\)$/, ', "Synthetic district")'))}>Append caption</button>
 <section aria-label="Streamed map"><TensquadsRenderer stream={stream} isStreaming={streaming} /></section>
 <button onClick={()=>setCustom(v=>!v)}>Toggle custom details</button><button onClick={()=>setHidden(v=>!v)}>Toggle hidden details</button>
 <section aria-label="React API"><CompetitorMap places={places} spot={spot} radius={0} renderDetails={hidden?null:custom?(place)=><p>Custom card: {place.name}</p>:undefined}/></section>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
