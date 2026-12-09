import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { InsightCard, Bars } from '@tensquads/ui/react';
import { TensquadsRenderer } from '@tensquads/ui/openui';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
import '@tensquads/ui/base.css';

function App() {
  const locale = new URLSearchParams(location.search).get('locale') === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  const [events, setEvents] = useState([]);
  const [mode, setMode] = useState('accept');
  const [resolve, setResolve] = useState(null);
  const [controlled, setControlled] = useState(true);
  const action = event => {
    setEvents(previous => [...previous, event]);
    if (mode === 'veto') return false;
    if (mode === 'pending') return new Promise(done => setResolve(() => done));
    if (mode === 'reject') return Promise.reject(new Error('Host rejected'));
    return true;
  };
  return <main style={{maxWidth: 800, margin: 'auto', padding: 16}}>
    <h1>Task 007 public component consumer</h1>
    <label>Host response <select aria-label="Host response" value={mode} onChange={event => setMode(event.target.value)}><option>accept</option><option>veto</option><option>pending</option><option>reject</option></select></label>
    <button onClick={() => {resolve?.(true); setResolve(null)}}>Accept pending action</button>
    <section aria-label="Streamed action"><TensquadsRenderer locale={locale} onAction={action} stream={'root = InsightCard("Late-night gap", "Zero competitors after 01:00.", null, null, "Use this", null, null, false, null)'} /></section>
    <section aria-label="No optional props"><TensquadsRenderer locale={locale} stream={'root = InsightCard("Evidence only", "No action required.", null, null, null, null, null, null, null)'} /></section>
    <section aria-label="Controlled card"><InsightCard title="Controlled pricing" finding="Below the district average." actionLabel="Use pricing" applied={controlled} onAppliedChange={setControlled} /></section>
    <section aria-label="Ranked owner"><Bars rows={[{label:'Low',value:10,display:'10'},{label:'Owner',value:20,display:'20',highlight:true},{label:'High',value:40,display:'40'}]} target={{value:30,label:'Target 30'}} /></section>
    <section aria-label="Legacy bars"><Bars rows={[{label:'Orders',value:1,display:'1'}]} /></section>
    <section aria-label="Null locale bars"><TensquadsRenderer locale={locale} stream={'root = Bars([{label:"Orders",value:1,display:"1",highlight:true}],null,null,null,null,null)'} /></section>
    <section aria-label="Streamed target"><TensquadsRenderer locale={locale} stream={'root = Bars([{label:"High",value:40,display:"40"},{label:"Owner",value:20,display:"20",highlight:true}],null,null,{value:30,label:"Target 30"},"Our shop",null)'} /></section>
    <pre aria-label="Action events">{JSON.stringify(events,null,2)}</pre>
  </main>;
}
createRoot(document.getElementById('root')).render(<App />);
