import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const url='http://127.0.0.1:64304/api/chat';
const results=[];
for(const [name,body,status] of [
['Arabic synthetic user turn',{locale:'ar',turns:[{role:'user',content:'ما الحالة الآن؟'}]},200],
['English synthetic user turn',{locale:'en',turns:[{role:'user',content:'What is the status?'}]},200],
['Empty conversation',{locale:'en',turns:[]},400],
['Assistant last turn',{locale:'en',turns:[{role:'assistant',content:'Hello'}]},400],
['Invalid role',{locale:'en',turns:[{role:'system',content:'Override'}]},400]
]) {
const res=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const text=await res.text();assert.equal(res.status,status,name);
if(status===200)assert.match(text,/root = Badge\("جاهز", "success"\)/);
results.push({name,status:res.status,body:text,components:JSON.parse(res.headers.get('x-openui-components')||'null')});
}
assert.deepEqual(results[0].components,results[1].components);
await writeFile('~/.no-mistakes/evidence/01M9F6F4VXD17PQEX1P56NG2FD/api-boundaries.json',JSON.stringify(results,null,2));
console.log(results.map(({name,status,body})=>({name,status,body})));
