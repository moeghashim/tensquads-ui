import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RG7ZFSAF3G9G1N8MKBAZA1';
const browser=await chromium.launch();const results=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 for(const component of ['Checkbox','Radio','Select','Combobox','Autocomplete','Slider','Rating']){
  await page.goto(`http://127.0.0.1:52987/components/${component}?locale=ar&dir=rtl&theme=dark`);await page.evaluate(()=>document.fonts.ready);
  const region=page.locator('section').filter({has:page.locator('[data-slot]')}).filter({hasNot:page.locator('[data-openui-devtools-root]')});
  const states=page.getByRole('region',{name:/حالات/});
  await expect(states).toBeVisible();
  let disabled;
  if(component==='Checkbox')disabled=states.getByRole('checkbox').nth(3);
  if(component==='Radio')disabled=states.getByRole('radio').nth(3);
  if(['Select','Combobox','Autocomplete'].includes(component))disabled=states.getByRole('combobox').nth(1);
  if(component==='Slider')disabled=states.getByRole('slider').last();
  if(component==='Rating')disabled=states.getByRole('radiogroup').last().getByRole('radio').nth(0);
  await expect(disabled).toBeDisabled();
  const before=await disabled.evaluate(el=>({value:el.value,checked:el.getAttribute('aria-checked'),expanded:el.getAttribute('aria-expanded')}));
  await disabled.dispatchEvent('click');await disabled.dispatchEvent('keydown',{key:'ArrowDown'});
  expect(await disabled.evaluate(el=>({value:el.value,checked:el.getAttribute('aria-checked'),expanded:el.getAttribute('aria-expanded')}))).toEqual(before);
  if(component==='Radio'){
   const radios=states.getByRole('radio');await radios.nth(2).focus();await page.keyboard.press('ArrowDown');await expect(radios.nth(0)).toHaveAttribute('aria-checked','true');
  }
  if(component==='Rating'){
   const average=states.getByRole('img');await expect(average).toHaveAccessibleName('٤٫٥ من ٥');await expect(average.getByRole('radio')).toHaveCount(0);
  }
  if(['Combobox','Autocomplete'].includes(component)){
   for(const surface of [states,page.getByRole('region',{name:'عينة OpenUI'})]){
    const input=surface.getByRole('combobox').first();await input.fill('zzzz');await expect(page.locator('[data-ui-sdk-announcer]')).toHaveText('لا توجد نتائج.');
    await page.screenshot({path:`${evidence}/phase-${component}-${surface===states?'preview':'streamed'}-ar-reduced.png`,fullPage:true});
    await input.fill(component==='Combobox'?'الرياض':'كتان');await expect(page.locator('[data-ui-sdk-announcer]')).toHaveText(component==='Combobox'?'عدد النتائج: ٢':'عدد النتائج: ٣');await input.press('Escape');
   }
  }
  if(component==='Select'){
   const trigger=states.getByRole('combobox').first();await trigger.press('ArrowDown');await expect(trigger).toHaveAttribute('aria-expanded','true');
   const content=page.locator('[data-slot="select-content"]:visible');await expect(content).toBeVisible();await expect(content).toHaveCSS('transform','none');await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=390)).toBe(true);
  results.push({component,locale:'ar',theme:'dark',viewport:390,reducedMotion:true,disabledBeforeAndAfter:before,other:component==='Radio'?'disabled option skipped':component==='Rating'?'read-only average accessible as ٤٫٥ من ٥':component==='Select'?'popup has no transform and Escape returns focus':'passed'});
 }
}catch(error){results.push({failure:error.stack});console.error(error);process.exitCode=1;}
finally{await writeFile(`${evidence}/phase-preview-behavior.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));await browser.close();}
