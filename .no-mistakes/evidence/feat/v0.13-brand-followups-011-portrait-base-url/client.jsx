import React from 'react';
import {hydrateRoot,createRoot} from 'react-dom/client';
import {App} from './app.jsx';
import '@tensquads/ui/tokens.css';
import '@tensquads/ui/styles.css';
const props=JSON.parse(document.getElementById('props').textContent);
window.recoverable=[];
if(props.clientOnly)createRoot(document.getElementById('app')).render(<App {...props}/>);
else hydrateRoot(document.getElementById('app'),<App {...props}/>,{onRecoverableError:e=>window.recoverable.push(String(e))});
