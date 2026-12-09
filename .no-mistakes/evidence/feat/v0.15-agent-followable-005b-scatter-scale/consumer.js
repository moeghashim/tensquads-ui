import React from 'react';
import { createRoot } from 'react-dom/client';
import { ScatterPlot } from '@tensquads/ui/react';
import '../../packages/ui/src/tokens/tokens.css';
import '../../packages/ui/src/fonts.css';
import '../../packages/ui/src/styles/base.css';
import '../../packages/ui/src/styles/styles.css';
const cases = {
 tiny:[1e-12,2e-12], large:[1e12,3e12], narrow:[1e12,1e12+1], negative:[-5e-7,-1e-7], cross:[-2e-8,3e-8], equal:[2e-9,2e-9], zero:[0,0]
};
const params=new URLSearchParams(location.search);
const name=params.get('case') || 'tiny';
const dir=params.get('dir') || 'ltr';
const explicit=params.get('explicit')==='1';
const values=cases[name];
document.documentElement.dir=dir;
document.documentElement.dataset.theme=params.get('theme') || 'light';
const format = value => name==='narrow' ? value.toFixed(2) : String(value);
const points=values.map((value,i)=>({id:String(i),label:i?'High':'Low',x:value,y:value, detail:'Synthetic scale sample'}));
const mid=values[0]+(values[1]-values[0])/2;
const style=document.createElement('style');style.textContent='main{max-width:1100px;margin:32px auto;padding:16px}h1{font-size:20px;margin-block-end:24px}';document.head.append(style);
createRoot(document.getElementById('root')).render(React.createElement(React.Fragment,null,
 React.createElement('h1',null,`ScatterPlot: ${name}, ${explicit?'explicit':'automatic'} domain, ${dir}`),
 React.createElement(ScatterPlot,{points,xLabel:'Input',yLabel:'Signal',label:'Scale validation',formatX:format,formatY:format, highlight:{x:mid,y:mid,label:'Middle'},...(explicit?{xDomain:values,yDomain:values}:{} )})
));
