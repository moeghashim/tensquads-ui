await openTab('http://127.0.0.1:5192/');
console.log((await snapshot(page)).tree);
const fixtures=await page.evaluate(()=>window.fixtures.filter(p=>!['Canvas','Chat','CommandPalette','Node','Inspector','MiniMap','OwnerMessage','Palette','Sidebar','ThemeToggle','Toolbar'].some(n=>p.includes('/'+n+'/'))));
const reports=[];
for(const fixture of fixtures){
 const locale=fixture.endsWith('.ar.txt')?'ar':'en';
 await page.evaluate(v=>window.mount({mode:'fixture',fixture:v.fixture,locale:v.locale}),{fixture,locale});
 await page.locator('main').getByRole('heading',{level:2,name:'Host state'}).waitFor();
 const r=await page.evaluate(async fixture=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const w=window;const entries=w.agent.snapshot().filter(e=>!e.offPage&&e.component!=='more');
  return {fixture,errors:w.errors.filter(e=>e.length>0),entries,unreadable:entries.filter(e=>!e.label?.trim()||e.label===e.ref||/^c\d+$/.test(e.label))};
 },fixture);
 reports.push(r);
}
console.log('RESULT_JSON:'+JSON.stringify(reports));
console.log((await snapshot(page)).tree);
console.log('SCREENSHOT_BASE64:'+Buffer.from(await page.screenshot({fullPage:true})).toString('base64'));
await closeTab(page);
