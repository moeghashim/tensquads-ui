await openTab('http://127.0.0.1:5198/.phase-test/index.html');
try {
 console.log((await snapshot(page)).tree);
 function equal(actual,expected,what){if(actual!==expected)throw new Error(`${what}: expected ${expected}, got ${actual}`);}
 async function changed(){console.log((await snapshot(page)).diff);}
 for (const id of ['building-body','building-children','done-body','done-children']) {
  const section=page.locator(`[data-section-id="${id}"]`);
  const trigger=section.locator('[data-slot="website-build-frame-section-trigger"]');
  for (const open of [false,true]) {
   if(open){await trigger.click();await changed();}
   equal(await trigger.getAttribute('aria-expanded'),String(open),`${id} initial`);
   const eventBefore=await page.locator('output[aria-label="Selection events"]').textContent();
   for(const association of ['wrapped','associated']) {
    await section.locator('label span').filter({hasText:`Delivery ${association} ${id}`}).click();await changed();
    equal(await section.getByRole('checkbox',{name:`${association==='wrapped'?'Wrapped':'Associated'} ${id}`,exact:true}).isChecked(),!open,`${id} ${association} checkbox activated`);
    equal(await trigger.getAttribute('aria-expanded'),String(open),`${id} ${association} preserves disclosure`);
   }
   await section.getByRole('button',{name:`Action ${id}`,exact:true}).locator('span').click();await changed();
   await section.getByRole('link',{name:`Link ${id}`,exact:true}).locator('span').click();await changed();
   await section.getByRole('combobox',{name:`Choice ${id}`,exact:true}).selectOption(open?'Pickup':'Delivery');await changed();
   await section.getByRole('textbox',{name:`Name ${id}`,exact:true}).click();await changed();
   await section.getByRole('textbox',{name:`Name ${id}`,exact:true}).fill(open?'Second':'First');await changed();
   await section.getByRole('textbox',{name:`Note ${id}`,exact:true}).click();await changed();
   await section.getByRole('textbox',{name:`Editable ${id}`,exact:true}).click();await changed();
   await section.getByRole('switch',{name:`Switch ${id}`,exact:true}).click();await changed();
   equal(await section.getByRole('switch',{name:`Switch ${id}`,exact:true}).getAttribute('aria-checked'),String(!open),`${id} switch activates`);
   await section.getByTestId(`${id}-focusable`).click();await changed();
   await section.locator('summary').click();await changed();
   equal(await trigger.getAttribute('aria-expanded'),String(open),`${id} nested controls preserve note`);
   equal(await page.locator('output[aria-label="Selection events"]').textContent(),eventBefore,`${id} nested controls emit no selection callbacks`);
   console.log(`PASS ${id}: nested button/link descendants, wrapped and for-associated labels, input/select/textarea, div Switch, contenteditable, tabindex and summary; disclosure ${open?'open':'closed'}`);
  }
  await section.getByTestId(`${id}-plain`).click();await changed();equal(await trigger.getAttribute('aria-expanded'),'false',`${id} plain body closes`);
  await section.getByTestId(`${id}-inert`).click();await changed();equal(await trigger.getAttribute('aria-expanded'),'true',`${id} inert label opens`);
  await trigger.press('Escape');await changed();equal(await trigger.getAttribute('aria-expanded'),'false',`${id} Escape closes`);
 }
 equal(await page.locator('output[aria-label="Action activations"]').textContent(),'8','nested actions execute exactly once');
 await page.getByRole('button',{name:'Mode: uncontrolled',exact:true}).click();await changed();
 equal(await page.locator('[data-section-id="done-body"]').getAttribute('data-selected'),'true','controlled initial selection');
 await page.getByRole('button',{name:'Host select done-children',exact:true}).click();await changed();
 equal(await page.locator('[data-section-id="done-children"]').getAttribute('data-selected'),'true','host selection applied');
 equal(await page.locator('[data-slot="website-build-frame-why"]').count(),1,'single controlled note');
 await page.locator('[data-section-id="building-body"] [data-slot="website-build-frame-section-trigger"]').press('Enter');await changed();
 equal(await page.locator('[data-section-id="building-body"]').getAttribute('data-selected'),'true','controlled callback selection');
 equal(await page.locator('[data-slot="website-build-frame-why"]').count(),1,'one note after keyboard transition');
 await page.setViewportSize({width:1440,height:1100});

 console.log('PASS controlled selection: initial value, host update, Enter callback, one note at a time');
} finally {await closeTab(page);}
