import React,{createElement as h,useEffect,useState} from 'react';
import {Squadmate,SquadmatePortraits as Provider,SQUADMATES} from '@tensquads/ui/squadmates';
import {Avatar,SquadmatePortraits as ReactProvider} from '@tensquads/ui/react';
import {TensquadsRenderer} from '@tensquads/ui/openui';
export const agents=['petra','pisa','kyoto','rio','zurich','giza','machu','angkor','delphi','sydney','greenwich','alexandria','venice'];
export function App({base='/crops'}) {
 const [current,setCurrent]=useState(base);
 useEffect(()=>{document.documentElement.dataset.hydrated='true'},[]);
 return h('main',null,h('h1',null,'Portrait provider — packed consumer'),h('p',null,'Server rendered portraits, nested Avatar and OpenUI, then hydrated in a real browser.'),h('button',{onClick:()=>setCurrent('/changed/')},'Change portrait base'),h(Provider,{baseUrl:current},h('section',{'aria-label':'Roster'},agents.map(agent=>h('div',{key:agent},h('h2',null,agent),[24,63,64,96].map(size=>h(Squadmate,{key:size,agent,state:'planning',size}))))),h('section',{'aria-label':'Nested Avatar'},h(Avatar,{squadmate:'pisa',state:'done'})),h('section',{'aria-label':'OpenUI'},h(TensquadsRenderer,{stream:'root = Squadmate("kyoto", "running", 64, "en")'})),h(ReactProvider,{baseUrl:'/inner///'},h('section',{'aria-label':'Inner provider'},h(Squadmate,{agent:'rio',state:'idle',size:32})))),h(ReactProvider,{baseUrl:'/sibling/'},h('section',{'aria-label':'Sibling provider'},h(Squadmate,{agent:'giza',state:'done',size:64}))));
}
export function DefaultApp(){useEffect(()=>{document.documentElement.dataset.hydrated='true'},[]);return h('main',null,h('h1',null,'Client-only portraits without provider'),agents.map(agent=>h('div',{key:agent},h('h2',null,agent),[32,64].map(size=>h(Squadmate,{key:size,agent,state:'idle',size})))))}
