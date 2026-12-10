
import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button} from '@tensquads/ui/react';
import {GeneratedPanel} from './GeneratedPanel';
import {agent} from './agent';
import {
  DataTable,
  StatusCell,
  type DataTableColumn,
  type DataTableRow,
} from "@tensquads/ui/react";


import '../packages/ui/dist/fonts.css';
import '../packages/ui/dist/tokens/tokens.css';
import '../packages/ui/dist/styles/styles.css';
import '../packages/ui/dist/styles/base.css';
const columns: DataTableColumn[] = [
  { key: "order", label: "Order", mono: true, width: "8rem" },
  { key: "customer", label: "Customer" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total", align: "end" },
];

const rows: DataTableRow[] = [
  {
    id: "ord-1042",
    cells: {
      order: "#1042",
      customer: "Nora Al-Harbi",
      status: <StatusCell label="Paid" tone="success" />,
      total: "SAR 245.00",
    },
  },
];


// Boundary cases required by the published DataTable contract.
rows.push({id:'missing',cells:{order:'#1043',customer:'Missing status and total'}});
rows.push({id:'nested',cells:{order:'#1044',customer:<button onClick={()=>window.nested=(window.nested||0)+1}>Open customer</button>}});
window.agent=agent;
function App(){const [selectedId,setSelectedId]=useState(null);const [saved,setSaved]=useState(0);const [deleted,setDeleted]=useState(0);
return <main style={{padding:'2rem'}}><h1>Published examples: real package consumer</h1><GeneratedPanel stream={"root = Card(\"Store summary\", \"Today\", null, [status, orders])\nstatus = Badge(\"Ready\", \"success\")\norders = StatTile(\"Orders\", \"142\")"}/><h2>Documented table shape</h2><DataTable
  caption="Recent orders"
  columns={columns}
  rows={rows}
  selectedId={selectedId}
  onRowSelect={setSelectedId}
/><output aria-label="Selected row">{selectedId??'none'}</output><h2>Documented agent bridge</h2><Button onClick={()=>setSaved(v=>v+1)}>Save draft</Button><Button data-agent-confirm="Deletes this synthetic record" onClick={()=>setDeleted(v=>v+1)}>Delete record</Button><output aria-label="Saved count">{saved}</output><output aria-label="Deleted count">{deleted}</output></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
