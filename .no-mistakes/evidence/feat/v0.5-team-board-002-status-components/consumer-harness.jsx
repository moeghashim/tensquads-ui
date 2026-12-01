import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Avatar, AvatarStack, Progress, ToastRegion, toast, createToaster} from '../../packages/ui/src/react/index.ts';
import '../../packages/ui/src/tokens/tokens.css';
import '../../packages/ui/src/styles/styles.css';
function App(){
 const [isolated]=useState(()=>createToaster());
 const [result,setResult]=useState('No callback');
 const [max,setMax]=useState(1);
 const [value,setValue]=useState(60);
 const options={duration:Infinity,cancel:{label:'Keep archived',onCancel:async()=>{setResult('Cancel pending');await new Promise(r=>setTimeout(r,300));setResult('Cancel completed');}},action:{label:'Undo',onAction:()=>setResult('Undo completed')}};
 return <main style={{padding:24,maxWidth:600}}><h1>Status consumer boundary checks</h1>
 <h2>Broken image</h2><Avatar src="/missing-photo.png" initials="AB" alt="Alex Boundary" presence="offline"/>
 <h2>Default presence and overflow</h2><AvatarStack aria-label="Boundary team" items={[{id:'a',initials:'AB',alt:'Alex'},{id:'b',initials:'CD',alt:'Chris'}]} max={max} overflow={2}/><button onClick={()=>setMax(0)}>Hide all members</button>
 <h2>Progress boundaries</h2><Progress label="Boundary progress" value={value}/><button onClick={()=>setValue(100)}>Complete progress</button><button onClick={()=>setValue(0)}>Reset progress</button>
 <h2>Global notices</h2><button onClick={()=>toast('Global archive',options)}>Global archive</button>{!location.search.includes('isolated-only') && <ToastRegion/>}
 <h2>Isolated notices</h2><button onClick={()=>isolated('Isolated archive',options)}>Isolated archive</button><button onClick={()=>isolated('Short notice',{duration:500})}>Timed notice</button><button onClick={()=>isolated.error('Failed operation',{duration:Infinity})}>Error notice</button><ToastRegion toaster={isolated} aria-label="Isolated notifications" side="top"/>
 <p role="status" aria-label="Callback result">{result}</p></main>
}
createRoot(document.getElementById('root')).render(<App/>);
