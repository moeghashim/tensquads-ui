import React from 'react';
import {createRoot} from 'react-dom/client';
import {TensquadsRenderer} from '@tensquads/ui/openui/index.js';
import '@tensquads/ui/tokens/tokens.css';
import '@tensquads/ui/styles/styles.css';
import '@tensquads/ui/styles/base.css';
const p = new URLSearchParams(location.search);
const locale = p.get('locale') || undefined;
document.documentElement.lang=locale || 'en';
document.documentElement.dir=locale==='ar'?'rtl':'ltr';
const money = `root = ApprovalCard("synthetic-approval", "refund", "Synthetic refund for unit verification", "synthetic-hash", "limit", 20000000, {refund:"Refund"}, ${p.has('explicit')?'"en"':'null'}, {}, {}, 20000000)`;
const streams = {
 money,
 currency: 'root = CurrencyInput("Budget", "SAR", 1250.5)',
 goal: 'root = GoalCard("zurich", "Synthetic goal", [{id:"s1", label:"Sub-goal", progress:0.45}])',
 queue: 'root = GenerationQueue([{id:"q1",type:"audio",prompt:"Synthetic audio",status:"running",progress:64,eta:12},{id:"q2",type:"audio",prompt:"Finished audio",status:"done",seconds:90}])'
};
createRoot(document.getElementById('root')).render(React.createElement('main',{style:{maxWidth:'760px',margin:'48px auto',padding:'24px'}},React.createElement('h1',null,'Public OpenUI acceptance host'),React.createElement('p',null,`Synthetic inputs · ${locale||'default English'} · ${p.get('case')||'money'}`),React.createElement(TensquadsRenderer,{stream:streams[p.get('case')]||money,...(locale?{locale}:{}),onAction:()=>true})));
