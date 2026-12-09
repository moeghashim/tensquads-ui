await openTab('http://127.0.0.1:5191/nodes?locale=en&dir=ltr&theme=light');await page.setViewportSize({width:1280,height:560});console.log((await snapshot(page)).tree);
const before=await page.getByRole('listbox',{name:'Workflow canvas'}).getByRole('option').count();
await page.getByRole('toolbar',{name:'Add a step'}).getByRole('button',{name:'End',exact:true}).scrollIntoViewIfNeeded();console.log((await snapshot(page)).diff);
console.log('SCREENSHOT:palette-bottom-visible.jpg:'+Buffer.from(await page.screenshot()).toString('base64'));
await page.getByRole('toolbar',{name:'Add a step'}).getByRole('button',{name:'End',exact:true}).click();console.log((await snapshot(page)).diff);
const after=await page.getByRole('listbox',{name:'Workflow canvas'}).getByRole('option').count();if(after!==before+1)throw Error('Lower Palette button did not insert a node');console.log({before,after,title:await page.getByRole('textbox',{name:'Title',exact:true}).inputValue()});
console.log('SCREENSHOT:palette-bottom-inserted.jpg:'+Buffer.from(await page.screenshot()).toString('base64'));
