import {createServer} from '../apps/preview/node_modules/vite/dist/node/index.js';
import react from '../apps/preview/node_modules/@vitejs/plugin-react/dist/index.js';
const server=await createServer({configFile:false,root:process.cwd(),plugins:[react()],server:{host:'127.0.0.1',port:5198,strictPort:true},cacheDir:'.local-validation/cache'});
await server.listen();
console.log('Contract harness ready on http://127.0.0.1:5198/.local-validation/');
for (const signal of ['SIGTERM','SIGINT']) process.on(signal,async()=>{await server.close();process.exit(0)});
