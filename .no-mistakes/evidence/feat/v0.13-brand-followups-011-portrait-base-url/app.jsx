import React, {useEffect} from 'react';
import {Squadmate, SquadmatePortraits, SQUADMATES} from '@tensquads/ui/squadmates';
import {Avatar, SquadmatePortraits as ReactPortraits} from '@tensquads/ui/react';
import {TensquadsRenderer} from '@tensquads/ui/openui';
export function App({base='/crops',clientOnly=false}) {
 useEffect(()=>{document.documentElement.dataset.hydrated='true'},[]);
 const portraits=<section aria-label="All portrait crops" style={{display:'flex',flexWrap:'wrap',gap:16}}>{SQUADMATES.flatMap(m=>[32,64].map(size=><div key={m.name+size}><Squadmate agent={m.name.toLowerCase()} size={size} state="planning"/>{m.name} {size}</div>))}</section>;
 if(clientOnly)return <main><h1>Client-only defaults</h1>{portraits}</main>;
 return <main><h1>Server-rendered portrait provider</h1><SquadmatePortraits baseUrl={base}>{portraits}<section aria-label="Nested Avatar"><Avatar squadmate="pisa" state="planning" size="md"/></section><section aria-label="OpenUI"><TensquadsRenderer stream={'root = Squadmate("kyoto", "planning", 64, "en")'}/></section><ReactPortraits baseUrl="/inner/"><section aria-label="Nested override"><Squadmate agent="rio" state="done" size={64}/></section></ReactPortraits></SquadmatePortraits><SquadmatePortraits baseUrl="/sibling"><section aria-label="Sibling"><Squadmate agent="giza" state="idle" size={32}/></section></SquadmatePortraits></main>
}
