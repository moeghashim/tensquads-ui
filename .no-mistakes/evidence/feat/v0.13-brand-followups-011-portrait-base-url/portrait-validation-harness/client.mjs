import React from 'react';
import {hydrateRoot,createRoot} from 'react-dom/client';
import {App,DefaultApp} from './app.mjs';
window.hydrationErrors=[];
if(location.pathname.startsWith('/ssr'))hydrateRoot(document.getElementById('root'),React.createElement(App,{base:new URLSearchParams(location.search).get('base')??'/crops'}),{onRecoverableError:e=>window.hydrationErrors.push(String(e))});
else createRoot(document.getElementById('root')).render(React.createElement(DefaultApp));
