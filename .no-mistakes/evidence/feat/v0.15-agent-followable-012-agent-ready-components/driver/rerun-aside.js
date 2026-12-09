await openTab('http://127.0.0.1:5188');
console.log((await snapshot(page)).tree);
await page.setViewportSize({width:1280,height:900});
const results=[];
try {
for(const group of ['money','destructive','canvas','palette','ordinary']){
await page.goto('http://127.0.0.1:5188');console.log((await snapshot(page)).diff);
try{const result=await page.evaluate(async(group)=>await window.tests[group](),group);results.push({group,result:'pass',evidence:result});console.log('RESULT|'+JSON.stringify(results.at(-1)));}
catch(e){results.push({group,result:'fail',error:String(e)});console.log('RESULT|'+JSON.stringify(results.at(-1)));}
console.log((await snapshot(page)).diff);
console.log('IMAGE|'+group+'.png|'+(await page.screenshot({fullPage:true})).toString('base64'));
}
}finally{await closeTab(page);}
console.log('COMPLETE|'+JSON.stringify(results.map(({group,result,error})=>({group,result,error}))));
