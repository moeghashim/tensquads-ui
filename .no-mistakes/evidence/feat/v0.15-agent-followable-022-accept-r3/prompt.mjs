import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {buildSystemPrompt} from '../packages/ui/dist/openui/server/index.js';
import {getRegisteredComponents} from '../packages/ui/dist/openui/index.js';
const evidence='~/.no-mistakes/evidence/01M9FZBY5HFRNPT64A1C9G011J';
const units = {
 ApprovalCard:{limit:['integer millionths','US dollar','20000000','$20.00'],amount:['integer millionths','US dollar','20000000','$20.00']},
 AgentRun:{progress:['0 to 100']}, BarChart:{highlight:['0-based','startIndex','endIndex']},
 BulkGeneration:{costPerRow:['SAR','0.22'],applyProgress:['0 to 100']},
 CompetitorMap:{radius:['percentage of map height','12 to 48','null/0']},
 CurrencyInput:{value:['major currency units','1250.5'],min:['major currency units'],max:['major currency units']},
 GenerationQueue:{'jobs.items.position':['1-based'],'jobs.items.progress':['0 to 100'],'jobs.items.eta':['seconds'],'jobs.items.seconds':['seconds']},
 GoalCard:{'subGoals.items.progress':['0 to 1','0.45','45%']},
 LiveRuns:{'runs.items.startedAt':['epoch milliseconds','ISO'],'runs.items.endedAt':['epoch milliseconds','ISO'],'runs.items.durationSeconds':['seconds'],now:['epoch milliseconds','ISO']},
 RunWaterfall:{'steps.items.start':['selected time unit'],'steps.items.duration':['selected time unit'],now:['selected time unit'],ticks:['selected time unit']},
 TaskQueue:{'tasks.items.progress':['0 to 100','null']}
};
const output=[];
for(const locale of ['en','ar']) for(const mode of ['ui','chat']) {
 const prompt=buildSystemPrompt({locale,mode});
 writeFileSync(`${evidence}/prompt-${locale}-${mode}.txt`,prompt);
 const catalogue=new Map([...prompt.matchAll(/^### (\w+)\n[^\n]*\nProps schema: (.+)$/gm)].map(m=>[m[1],JSON.parse(m[2])]));
 for(const [name,fields] of Object.entries(units)) for(const [path,terms] of Object.entries(fields)) {
   let schema=catalogue.get(name);
   for(const key of path.split('.')) schema=key==='items'?schema.items:schema.properties[key];
   for(const term of terms) assert.ok(schema.description?.includes(term),`${locale}/${mode} ${name}.${path}: ${term}`);
   output.push({locale,mode,field:`${name}.${path}`,description:schema.description});
 }
}
const specs=new Map(getRegisteredComponents().map(x=>[x.name,x]));
const approval={approvalId:'synthetic',action:'refund',content:'Synthetic request',contentHash:'synthetic',amount:20000000,limit:20000000};
assert.equal(specs.get('ApprovalCard').props.safeParse(approval).success,true);
for(const field of ['amount','limit']) for(const invalid of [-1,0.5]) assert.equal(specs.get('ApprovalCard').props.safeParse({...approval,[field]:invalid}).success,false);
const goal={agent:'zurich',goal:'Synthetic goal',subGoals:[{id:'a',label:'Step',progress:0.45}]};
assert.equal(specs.get('GoalCard').props.safeParse(goal).success,true);
assert.equal(specs.get('GoalCard').props.safeParse({...goal,subGoals:[{...goal.subGoals[0],progress:45}]}).success,false);
writeFileSync(`${evidence}/emitted-unit-contracts.json`,JSON.stringify({oracle:'Task 022: money in integer USD millionths; input cost in major currency units; fractions 0..1 versus percentage 0..100; duration and timestamp units. Actual public buildSystemPrompt outputs, plus public registered schema validation.',units:output,boundaries:'20,000,000 accepted; negative and fractional millionths rejected; fraction .45 accepted and 45 rejected.'},null,2));
console.log('Public buildSystemPrompt: units present in English/Arabic UI/chat output. Public registered schemas: documented valid values accepted, negative/fractional millionths and percentage-as-fraction rejected.');
