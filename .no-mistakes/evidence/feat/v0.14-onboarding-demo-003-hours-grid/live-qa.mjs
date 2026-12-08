import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9B6BXVT622RER2GZGQW4BSQ';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:900}});
const page=await context.newPage();
const observations=[];
const note=(name,details)=>{observations.push({name,details});console.log(name,JSON.stringify(details));};
try {
 await page.goto('http://127.0.0.1:5200/components/HoursGrid?locale=en&dir=ltr&theme=light&frame=true');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const grid=page.locator('[data-slot="hours-grid"]').first();
 await expect(grid.getByRole('table',{name:'Competitor opening hours'})).toBeVisible();
 await expect(grid.getByRole('columnheader')).toHaveText(['11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00','23:00','00:00','01:00','02:00']);
 const griddle=grid.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Griddle & Co.',exact:true})});
 await expect(griddle.locator('[data-hour="0"]')).toHaveText('open');
 await expect(griddle.locator('[data-hour="1"]')).toHaveText('closed, gap');
 const fractional=grid.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Olaya Smash House',exact:true})});
 await expect(fractional.locator('[data-hour="0"]')).toHaveText('open');
 await expect(fractional.locator('[data-hour="1"]')).toHaveText('closed, gap');
 const owner=grid.locator('[data-highlighted="true"]');
 await expect(owner.getByRole('rowheader')).toHaveText('Your spot');
 await expect(owner.locator('[data-hour="2"]')).toHaveAttribute('data-state','highlighted');
 await expect(grid.getByText('0 open after 01:00',{exact:true})).toBeVisible();
 const split=page.getByRole('table',{name:'Daily shift coverage'});
 const splitRow=split.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Griddle & Co.',exact:true})});
 for(const [hour,status] of [[12,'open'],[15,'closed'],[17,'closed'],[18,'open'],[23,'closed']]) await expect(splitRow.locator(`[data-hour="${hour}"]`)).toHaveText(status);
 await expect(split.locator('[data-gap], [data-highlighted]')).toHaveCount(0);
 await page.screenshot({path:`${evidence}/hours-en-light.png`,fullPage:true});
 note('React overnight, fractional and split-shift example',{hours:await grid.getByRole('columnheader').allTextContents(),gap:'01:00–03:00; owner remains open'});
 for (const locale of ['en','ar']) {
  for(const theme of ['light','dark']) {
   await page.setViewportSize({width:390,height:844});
   await page.goto(`http://127.0.0.1:5200/components/HoursGrid?locale=${locale}&dir=${locale==='ar'?'rtl':'ltr'}&theme=${theme}&frame=true`);
   await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
   const current=page.locator('[data-slot="hours-grid"]').first();
   const scroll=current.locator('[data-slot="hours-grid-scroll"]');
   await expect(current.getByRole('columnheader').first()).toHaveText(locale==='ar'?'١١:٠٠':'11:00');
   await page.evaluate(()=>document.fonts.ready);
   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
   const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));
   expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
   const overflow=await scroll.evaluate(el=>({width:el.clientWidth,content:el.scrollWidth}));
   expect(overflow.content).toBeGreaterThan(overflow.width);
   const headers=await current.getByRole('columnheader').evaluateAll(els=>els.slice(0,2).map(el=>el.getBoundingClientRect().x));
   expect(locale==='ar'?headers[0]>headers[1]:headers[0]<headers[1]).toBeTruthy();
   await scroll.focus();
   await page.keyboard.press('Tab');
   await page.keyboard.press('Shift+Tab');
   await expect(scroll).toBeFocused();
   await page.keyboard.press(locale==='ar'?'ArrowLeft':'ArrowRight');
   await expect.poll(()=>scroll.evaluate(el=>Math.abs(el.scrollLeft))).toBeGreaterThan(0);
   const fixture=page.getByRole('region',{name:locale==='ar'?'عينة OpenUI':'OpenUI fixture'});
   await expect(fixture.getByRole('table')).toBeVisible();
   await expect(fixture.getByRole('columnheader').last()).toHaveText(locale==='ar'?'٠٢:٠٠':'02:00');
   await expect(fixture.locator('[data-gap="true"][data-state="gap"]')).toHaveCount(12);
   await page.screenshot({path:`${evidence}/hours-${locale}-${theme}-390.png`,fullPage:true});
   note(`390px ${locale} ${theme} keyboard scrolling, mirroring and OpenUI`,{dimensions,overflow,headerPositions:headers,scrollLeft:await scroll.evaluate(el=>el.scrollLeft)});
  }
 }
 await page.setViewportSize({width:1440,height:900});
 await page.goto('http://127.0.0.1:5200/components/HoursGrid?locale=en&dir=ltr&theme=light&frame=true');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await page.goto('http://127.0.0.1:5200/components/HoursGrid?locale=en&dir=ltr&theme=light&frame=true');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 await page.goto('http://127.0.0.1:5198/components/HoursGrid?locale=en&dir=ltr&theme=light&frame=true');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const props={caption:'Full-day boundary',startHour:0,endHour:24,rows:[{id:'open',label:'Always open',spans:[{start:9,end:9}]},{id:'closed',label:'Closed all day',spans:[]}],gap:{start:9,end:9,label:'Full-day gap'}};
 const mount=async props=>page.evaluate(async props=>{const m=await import('/src/.hours-grid-qa.tsx');m.mount(props)},props);
 for(const startHour of [0,11]) {
  await mount({...props,startHour,endHour:startHour===0?24:11});
  for(const consumer of ['React consumer','OpenUI consumer']) {
   const region=page.getByRole('region',{name:consumer});
   await expect(region.getByRole('columnheader')).toHaveCount(24);
   const open=region.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Always open',exact:true})});
   const closed=region.getByRole('row').filter({has:page.getByRole('rowheader',{name:'Closed all day',exact:true})});
   await expect(open.locator('[data-state="open"]')).toHaveCount(24);
   await expect(closed.locator('[data-state="gap"]')).toHaveCount(24);
  }
  note('Equal endpoints cover a full day in React and OpenUI',{startHour,endHour:startHour===0?24:11,openCells:24,gapCells:24});
 }
 await page.screenshot({path:`${evidence}/equal-endpoints-react-openui.png`,fullPage:true});
 await mount({...props,caption:'Early morning overnight coverage',startHour:0,endHour:3,rows:[{id:'night',label:'Night shift',spans:[{start:18,end:3}]}],gap:undefined});
 for(const consumer of ['React consumer','OpenUI consumer']) {
  const region=page.getByRole('region',{name:consumer});
  await expect(region.getByRole('columnheader')).toHaveText(['00:00','01:00','02:00']);
  await expect(region.locator('[data-state="open"]')).toHaveCount(3);
 }
 note('Clock-hour overnight span remains open in early-morning view',{span:'18–03',view:'00–03',openHours:['00','01','02']});
 const invalid=await page.evaluate(async props=>{const m=await import('/src/.hours-grid-qa.tsx'); return [m.validate(props),m.validate({...props,rows:[{id:'bad',label:'Invalid extended hours',spans:[{start:18,end:27}]}]}),m.validate({...props,gap:{start:18,end:27,label:'Invalid gap'}})]},props);
 expect(invalid).toEqual([true,false,false]);
 note('OpenUI validates clock-hour contract',{validFullDay:invalid[0],extendedSpanAccepted:invalid[1],extendedGapAccepted:invalid[2]});
 await writeFile(`${evidence}/live-observations.json`,JSON.stringify(observations,null,2));
} catch(error) {
 await page.screenshot({path:`${evidence}/failure.png`,fullPage:true}).catch(()=>{});
 await writeFile(`${evidence}/live-observations.json`,JSON.stringify({observations,error:String(error)},null,2));
 throw error;
} finally {await context.close();await browser.close();}
