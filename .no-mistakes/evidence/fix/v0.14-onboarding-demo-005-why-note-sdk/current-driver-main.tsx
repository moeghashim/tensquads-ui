import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {WebsiteBuildFrame} from '../packages/ui/src/react/WebsiteBuildFrame/WebsiteBuildFrame';
import {Switch,SwitchThumb} from '../packages/ui/src/react/Switch/Switch';
import '../packages/ui/src/tokens/tokens.css';
import '../packages/ui/src/styles/styles.css';
import '../packages/ui/src/fonts.css';
function App(){
 const [mode,setMode]=useState('uncontrolled'); const [selected,setSelected]=useState<string|null>('done-body');const [events,setEvents]=useState<(string|null)[]>([]); const [activations,setActivations]=useState(0);
 const sections=['building','done'].flatMap(state=>['body','children'].map(slot=>{const id=`${state}-${slot}`;return {id,tag:'Demo data',title:id,why:`Research rationale for ${id}`,state,[slot]:<div>
 <p data-testid={`${id}-plain`}>Plain section text</p>
 <button onClick={()=>setActivations(n=>n+1)}><span>Action {id}</span></button>
 <a href={`#${id}-target`}><span>Link {id}</span></a>
 <label><input type="checkbox" aria-label={`Wrapped ${id}`}/><span>Delivery wrapped {id}</span></label>
 <input id={`${id}-check`} type="checkbox" aria-label={`Associated ${id}`}/><label htmlFor={`${id}-check`}><span>Delivery associated {id}</span></label>
 <select aria-label={`Choice ${id}`}><option>Pickup</option><option>Delivery</option></select>
 <input aria-label={`Name ${id}`}/><textarea aria-label={`Note ${id}`}/>
 <Switch aria-label={`Switch ${id}`} render={<div/>}><SwitchThumb/></Switch>
 <div contentEditable suppressContentEditableWarning aria-label={`Editable ${id}`} role="textbox">Edit me</div>
 <div tabIndex={0} data-testid={`${id}-focusable`}>Focusable child</div>
 <details><summary>Details {id}</summary>Nested details content</details>
 <label data-testid={`${id}-inert`}>Unassociated inert label</label>
 </div>};}));
 return <main><h1>Real component with synthetic nested controls</h1><p>Demo data. Local isolated contract fixture.</p><button onClick={()=>setMode(mode==='uncontrolled'?'controlled':'uncontrolled')}>Mode: {mode}</button><button onClick={()=>setSelected('done-children')}>Host select done-children</button><output aria-label="Selection events">{JSON.stringify(events)}</output><output aria-label="Action activations">{activations}</output><WebsiteBuildFrame key={mode} address="local-demo.test" sections={sections as any} {...(mode==='controlled'?{selectedSectionId:selected}:{})} onSelectedSectionChange={id=>{setEvents(v=>[...v,id]);if(mode==='controlled')setSelected(id);}}/></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
