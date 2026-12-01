import {createServer} from '../apps/preview/node_modules/vite/dist/node/index.js';
import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M8RG7ZFSAF3G9G1N8MKBAZA1';
const server=await createServer({configFile:false,root:new URL('.',import.meta.url).pathname,server:{host:'127.0.0.1',port:5188,strictPort:true,fs:{allow:[process.cwd()]}},esbuild:{jsx:'automatic'}});
let browser; const results=[];
try {
 await server.listen(); browser=await chromium.launch();const page=await browser.newPage({viewport:{width:850,height:1100}});
 page.on('pageerror',error=>results.push({browserError:error.message}));
 await page.goto('http://127.0.0.1:5188');await page.waitForFunction(()=>window.ready);
 async function mount(stream,locale='en',streaming=false){await page.evaluate(({stream,locale,streaming})=>window.mount(stream,locale,streaming),{stream,locale,streaming});await expect(page.getByRole('heading',{level:1})).toHaveText(`Choice form · ${locale}`);}
 async function submit(){await page.getByRole('button',{name:'Save',exact:true}).click();await expect.poll(()=>page.evaluate(()=>window.events.length)).toBeGreaterThan(0);return page.evaluate(()=>window.events.at(-1).formState?.Test??{});}
 const stream='root = Form("Test", [Checkbox("Notify", true), Radio("Channel", ["Courier", "Pickup"]), Select("Owner", ["Petra", "Pisa"], "Pisa"), Combobox("City", ["Riyadh", "Jeddah"], "Jeddah"), Autocomplete("Product", ["Alpha", "Alpine", "Beta"], "Alpha"), Slider("Amount", 0.3, 0.1, 1, 0.1), Slider("Default"), Rating("Score", 3, 3), Rating("Average", 2.5, 3, true), Select("Empty select", ["Petra"]), Combobox("Empty combo", ["Riyadh"])], "Save", {type: "Save"})';
 for(const locale of ['en','ar']){
  await mount(stream,locale);await expect(page.getByRole('slider',{name:'Amount',exact:true})).toHaveValue('0.3');
  const initial=await submit();const expected={Notify:true,Channel:'Courier',Owner:'Pisa',City:'Jeddah',Product:'Alpha',Amount:'0.3',Default:'50',Score:'3',Average:'2.5','Empty select':'','Empty combo':''};
  for(const [key,value] of Object.entries(expected))expect(initial[key]?.value,`${locale} initial ${key}`).toBe(value);
  await page.getByRole('checkbox',{name:'Notify'}).press('Space');await page.getByRole('radio',{name:'Pickup',exact:true}).click();
  const select=page.getByRole('combobox',{name:'Owner',exact:true});await select.press('ArrowDown');await page.locator('#root').getByRole('option',{name:'Petra',exact:true}).click();await expect(select).toBeFocused();
  const city=page.getByRole('combobox',{name:'City',exact:true});await city.fill('Riy');await city.press('ArrowDown');await city.press('Enter');await expect(city).toHaveValue('Riyadh');
  const product=page.getByRole('combobox',{name:'Product',exact:true});await product.fill('Custom SKU');await product.press('Escape');await expect(product).toHaveValue('Custom SKU');
  const amount=page.getByRole('slider',{name:'Amount',exact:true});await amount.press(locale==='ar'?'ArrowLeft':'ArrowRight');
  const score=page.getByRole('radiogroup',{name:'Score',exact:true});await score.getByRole('radio').nth(0).click();
  const edited=await submit();for(const [key,value] of Object.entries({Notify:false,Channel:'Pickup',Owner:'Petra',City:'Riyadh',Product:'Custom SKU',Amount:'0.4',Score:'1'}))expect(edited[key]?.value,`${locale} edited ${key}`).toBe(value);
  results.push({scenario:'OpenUI defaults and edits',locale,initial,edited});await page.screenshot({path:`${evidence}/phase-form-${locale}.png`,fullPage:true});
 }
 const invalid=[...['Radio','Select','Combobox'].flatMap(name=>[`${name}("Choice", ["Courier", "Pickup"], "Express")`,`${name}("Choice", ["Courier", "Courier"])`]),...['11, 0, 10, 1','-1, 0, 10, 1','5, 10, 0, 1','5, 0, 10, 2','5, 0, 10, 0'].map(args=>`Slider("Choice", ${args})`),'Rating("Choice", 4, 3)','Rating("Choice", 2.5, 5)'];
 for(const control of invalid){await mount(`root = Form("Test", [${control}], "Save", {type: "Save"})`);await expect(page.getByRole('button',{name:'Save',exact:true})).toBeVisible();const values=await submit();expect(values.Choice).toBeUndefined();results.push({scenario:'Reject invalid default',control,submitted:values});}
 for(const locale of ['en','ar'])for(const component of ['Combobox','Autocomplete']){
  await mount(`root = ${component}("Search", ["Alpha", "Alpine", "Beta"])`,locale);
  const input=page.getByRole('combobox',{name:'Search'});await input.fill('zzzz');await expect(page.locator('#root').getByRole('option')).toHaveCount(0);
  await expect(page.locator('[data-ui-sdk-announcer]')).toHaveText(locale==='ar'?'لا توجد نتائج.':'No results');
  if(component==='Combobox')await expect(page.getByText(locale==='ar'?'لا توجد نتائج مطابقة.':'No matches.',{exact:true})).toBeVisible();
  await page.screenshot({path:`${evidence}/phase-empty-${component}-${locale}.png`,fullPage:true});
  const empty=await page.locator('[data-ui-sdk-announcer]').innerText();await input.fill('Al');await expect(page.locator('#root').getByRole('option')).toHaveCount(2);await expect(page.locator('[data-ui-sdk-announcer]')).toHaveText(locale==='ar'?'عدد النتائج: ٢':'2 results');
  results.push({scenario:'Localized streamed search',component,locale,empty,count:await page.locator('[data-ui-sdk-announcer]').innerText()});
 }
 await mount(stream,'en',true);await expect(page.getByRole('button',{name:'Save',exact:true})).toBeDisabled();await expect(page.getByRole('checkbox',{name:'Notify'})).toBeDisabled();await expect(page.getByRole('combobox',{name:'Owner',exact:true})).toBeDisabled();await expect(page.getByRole('combobox',{name:'City',exact:true})).toBeDisabled();await expect(page.getByRole('combobox',{name:'Product',exact:true})).toBeDisabled();await expect(page.getByRole('slider',{name:'Amount',exact:true})).toBeDisabled();
 results.push({scenario:'Streaming form prevents interaction',result:'disabled'});
 console.log(JSON.stringify(results,null,2));
} catch(error){results.push({failure:error.stack});console.error(error);process.exitCode=1;}
finally{await writeFile(`${evidence}/phase-form-behavior.json`,JSON.stringify(results,null,2));await browser?.close();await server.close();}
