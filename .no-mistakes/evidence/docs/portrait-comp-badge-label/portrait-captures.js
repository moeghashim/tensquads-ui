const base='http://127.0.0.1:5197/apps/preview/.impeccable/mocks/portrait-avatars/';
const shot=async name=>{const data=(await page.screenshot()).toString('base64');for(let n=0;n<data.length;n+=8000)console.log('IMAGECHUNK '+name+' '+data.slice(n,n+8000));};
await openTab(base+'badges.html');
try {
 await page.setViewportSize({width:1440,height:1000}); console.log((await snapshot(page,{interactive:true})).tree);
 await page.evaluate(()=>document.querySelector('h2').scrollIntoView());
 await shot('badges-en-light.jpg');
 await page.goto(base+'badges.html?locale=ar&theme=dark');await page.setViewportSize({width:390,height:844});console.log((await snapshot(page,{interactive:true})).tree);
 await page.evaluate(()=>document.querySelector('h2').scrollIntoView());await shot('badges-ar-dark-mobile.jpg');
 await page.goto(base+'in-context.html?locale=ar&theme=dark&option=both');console.log((await snapshot(page,{interactive:true})).tree);
 await page.evaluate(()=>document.querySelector('h2').scrollIntoView());await shot('context-ar-dark-mobile-comparison.jpg');
 await page.goto(base+'small-sizes.html');await page.setViewportSize({width:1440,height:1000});console.log((await snapshot(page,{interactive:true})).tree);
 await page.evaluate(()=>Array.from(document.querySelectorAll('h2')).find(h=>h.innerText.startsWith('Decision 2')).scrollIntoView());await shot('size-boundary-en-light.jpg');
}finally{await closeTab(page);}
