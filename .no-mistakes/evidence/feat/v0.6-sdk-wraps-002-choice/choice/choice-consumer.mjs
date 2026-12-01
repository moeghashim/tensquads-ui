import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RG7ZFSAF3G9G1N8MKBAZA1/choice';
const browser=await chromium.launch({headless:true});
const records=[];
const page=await browser.newPage({viewport:{width:1000,height:1100}});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const show=async(stream,locale='en',busy=false)=>{await page.goto('http://127.0.0.1:5199');await page.waitForFunction(()=>window.showChoice);await page.evaluate(({stream,locale,busy})=>window.showChoice(stream,locale,busy),{stream,locale,busy});await expect(page.getByRole('button',{name:'Save'})).toBeVisible();};
const submit=async()=>{await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#action')).not.toHaveText('null');return JSON.parse(await page.locator('#action').innerText()).formState.Test;};
try {
 await page.goto('http://127.0.0.1:5199');
 await expect(page.getByRole('checkbox',{name:'Automatic'})).toBeVisible();
 const defaults={Automatic:true,Channel:'Courier',Owner:'Pisa',City:'Jeddah',Product:'Linen',Amount:'0.3',Score:'3'};
 let state=await submit();for(const [key,value] of Object.entries(defaults))expect(state[key].value).toBe(value);
 records.push({scenario:'Valid defaults are submitted without interaction',state});
 await page.getByRole('checkbox',{name:'Automatic'}).press('Space');
 await page.getByRole('radio',{name:'Pickup',exact:true}).click();
 const select=page.getByRole('combobox',{name:'Owner',exact:true});await select.press('ArrowDown');await page.getByRole('option',{name:'Petra',exact:true}).click();
 const combo=page.getByRole('combobox',{name:'City',exact:true});await combo.fill('Riy');await combo.press('ArrowDown');await combo.press('Enter');await expect(combo).toHaveValue('Riyadh');
 const auto=page.getByRole('combobox',{name:'Product',exact:true});await auto.fill('Custom product');await auto.press('Escape');await expect(auto).toHaveValue('Custom product');
 await page.getByRole('slider',{name:'Amount'}).press('ArrowRight');
 await page.getByRole('radio',{name:'4 of 5',exact:true}).click();
 state=await submit();const edited={Automatic:false,Channel:'Pickup',Owner:'Petra',City:'Riyadh',Product:'Custom product',Amount:'0.4',Score:'4'};for(const [key,value] of Object.entries(edited))expect(state[key].value).toBe(value);
 records.push({scenario:'Edited choices and free text are submitted',state});await page.screenshot({path:`${evidence}/consumer-edited-form.png`,fullPage:true});
 await combo.fill('Unknown city');await combo.press('Escape');await expect(combo).toHaveValue('Riyadh');state=await submit();expect(state.City.value).toBe('Riyadh');records.push({scenario:'Combobox rejects unmatched free text',state});
 const invalid=[...['Radio','Select','Combobox'].flatMap(name=>[`${name}("Choice", ["Courier", "Pickup"], "Express")`,`${name}("Choice", ["Courier", "Courier"])`]),'Slider("Choice", 11, 0, 10, 1)','Slider("Choice", -1, 0, 10, 1)','Slider("Choice", 5, 10, 0, 1)','Slider("Choice", 5, 0, 10, 2)','Slider("Choice", 5, 0, 10, 0)','Rating("Choice", 4, 3)','Rating("Choice", 2.5, 5)'];
 for (const control of invalid) {await show(`root = Form("Test", [${control}], "Save", {type:"Save"})`);const result=await submit();expect(result?.Choice).toBeUndefined();records.push({scenario:'Invalid initial choice omitted from form action',control,state:result??{}});}
 await page.screenshot({path:`${evidence}/invalid-default-excluded.png`,fullPage:true});
 for(const locale of ['en','ar'])for(const name of ['Combobox','Autocomplete']) {
  await show(`root = Form("Test", [${name}("Search", ["Alpha", "Alpine", "Beta"])], "Save", {type:"Save"})`,locale);
  const input=page.getByRole('combobox',{name:'Search'});await input.fill('zzzz');await expect(page.locator('main').getByRole('option')).toHaveCount(0);
  const announcer=page.locator('[data-ui-sdk-announcer]');await expect(announcer).toHaveText(locale==='ar'?'لا توجد نتائج.':'No results');
  const emptyAnnouncement=await announcer.innerText();
  if(name==='Combobox')await expect(page.getByText(locale==='ar'?'لا توجد نتائج مطابقة.':'No matches.',{exact:true})).toBeVisible();
  await page.screenshot({path:`${evidence}/${name.toLowerCase()}-${locale}-empty.png`,fullPage:true});
  await input.fill('Al');await expect(page.locator('main').getByRole('option')).toHaveCount(2);await expect(announcer).toHaveText(locale==='ar'?'عدد النتائج: ٢':'2 results');
  const countAnnouncement=await announcer.innerText();await input.press('ArrowDown');await input.press('Enter');await expect(input).toHaveValue('Alpha');
  records.push({scenario:'Localized search no-results, result count and keyboard choice',locale,control:name,emptyAnnouncement,countAnnouncement,selected:await input.inputValue()});
 }
 // Public streaming guard: controls must not change while stream is incomplete.
 const guarded='root = Form("Test", [Checkbox("Automatic", true), Radio("Channel", ["Courier", "Pickup"]), Select("Owner", ["Petra", "Pisa"], "Pisa"), Combobox("City", ["Riyadh", "Jeddah"], "Jeddah"), Autocomplete("Product", ["Linen", "Cotton"], "Linen"), Slider("Amount", 50), Rating("Score", 3)], "Save", {type:"Save"})';
 await show(guarded,'en',true);
 for(const control of [page.getByRole('checkbox'),page.getByRole('combobox',{name:'Owner'}),page.getByRole('combobox',{name:'City'}),page.getByRole('combobox',{name:'Product'}),page.getByRole('slider')])await expect(control).toBeDisabled();
 await expect(page.getByRole('radio',{name:'Pickup',exact:true})).toBeDisabled();await expect(page.getByRole('radio',{name:'4 of 5',exact:true})).toBeDisabled();
 records.push({scenario:'All seven streamed controls disable interaction during streaming',result:'disabled'});
 expect(errors).toEqual([]);
} catch(error) {records.push({failure:error.stack});process.exitCode=1;await page.screenshot({path:`${evidence}/consumer-failure.png`,fullPage:true});}
finally {await fs.writeFile(`${evidence}/consumer-results.json`,JSON.stringify({records,errors},null,2));console.log(JSON.stringify(records,null,2));await browser.close();}
