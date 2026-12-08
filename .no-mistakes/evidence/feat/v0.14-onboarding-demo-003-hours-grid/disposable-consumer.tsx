import React from 'react';
import { createRoot } from 'react-dom/client';
import { HoursGrid } from '@tensquads/ui/react';
import { TensquadsRenderer } from '@tensquads/ui/openui';
import { HoursGridOpenUI } from '../../../packages/ui/src/react/HoursGrid/HoursGrid.openui';
let root: ReturnType<typeof createRoot>;
export function mount(props: any) {
  if (!root) {
    const host = document.createElement('main');
    document.body.replaceChildren(host);
    root = createRoot(host);
  }
  const stream = `root = HoursGrid(${[props.caption,props.startHour,props.endHour,props.rows,props.highlightedRowId ?? null,props.gap ?? null,props.locale ?? 'en'].map(value => JSON.stringify(value)).join(', ')})`;
  root.render(<div style={{padding:16}}><h1>HoursGrid clock-hour contract</h1><h2>React consumer</h2><section aria-label="React consumer"><HoursGrid {...props}/></section><h2>OpenUI consumer</h2><section aria-label="OpenUI consumer"><TensquadsRenderer stream={stream}/></section></div>);
}
export function validate(props: unknown) { return HoursGridOpenUI.props.safeParse(props).success; }
