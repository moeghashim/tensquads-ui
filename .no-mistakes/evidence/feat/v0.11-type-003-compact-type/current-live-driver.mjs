import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
const require=createRequire(process.cwd()+'/package.json');
const {chromium,expect}=require('@playwright/test');
const out='~/.no-mistakes/evidence/01M96DE6DN9CZPX04EQJ52K76M';
const browser=await chromium.launch();
const report=[];
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage(); page.setDefaultTimeout(10000);
async function open(route,locale='en',theme='light',target=page){
 await target.goto('http://127.0.0.1:5173'+route+'?locale='+locale+'&theme='+theme+'&dir='+(locale==='ar'?'rtl':'ltr')+(route.startsWith('/templates/')?'&frame=true':''));
 await expect(target.locator('html')).toHaveAttribute('data-hydrated','true');
 await target.evaluate(()=>document.fonts.ready);
}
async function shot(name,target=page){await target.screenshot({path:out+'/current-'+name+'.png',fullPage:true,animations:'disabled'});}
async function fonts(selector,target=page){return target.locator(selector).evaluateAll(es=>es.filter(e=>e.checkVisibility()&&e.textContent.trim()).map(e=>({text:e.textContent.trim().slice(0,90),size:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight,weight:getComputedStyle(e).fontWeight})));}
async function audit(selector,target=page){return target.locator(selector).evaluateAll(roots=>roots.flatMap(root=>[root,...root.querySelectorAll('*')]).filter(e=>e.checkVisibility()&&!e.closest('.ts-stat-tile__value,.ts-avatar__sr')&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>({text:[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim().slice(0,80),size:getComputedStyle(e).fontSize,tag:e.tagName,class:e.getAttribute('class')})).filter(e=>!['24px','14px','12px'].includes(e.size)&&!e.class?.includes('rolling-number')&&!e.class?.includes('stat-tile__value')));}
try{
 await open('/components/PageHeader');
 const header=await fonts('.dashboard-component-preview .ts-page-header__title,.dashboard-component-preview .ts-page-header__subtitle,.dashboard-component-preview .ts-page-header__meta');
 await shot('page-header'); report.push({scenario:'PageHeader title/subtitle/meta',observed:header});
 for(const route of ['/dashboards/home','/dashboards/admin','/templates/app-shell','/templates/dashboard','/templates/list','/templates/settings','/templates/list-detail','/templates/chat','/templates/team-board']){
  for(const locale of ['en','ar']){
   await page.setViewportSize({width:1440,height:1000}); await open(route,locale);
   const selector=route.startsWith('/dashboards/')?'.dashboard-panel':'.template-shell';
   const root=await page.locator(selector).count()?selector:'main';
   report.push({scenario:'App screen scale',route,locale,headers:await fonts('.ts-page-header__title,.ts-page-header__subtitle,.ts-page-header__meta'),offScale:await audit(root),chartLabels:await fonts('.ts-bar-chart__gridline > span,.ts-bar-chart__tick,.ts-bar-chart__month')});
   if(['/dashboards/home','/templates/settings','/templates/team-board'].includes(route)) await shot(route.split('/').pop()+'-'+locale+'-desktop');
   await page.setViewportSize({width:390,height:844});
   report.push({scenario:'Mobile layout',route,locale,dimensions:await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth})),offScale:await audit(root)});
   if(['/dashboards/home','/templates/settings'].includes(route)) await shot(route.split('/').pop()+'-'+locale+'-mobile');
  }
 }
 await page.setViewportSize({width:1440,height:1000}); await open('/templates/list-detail');
 await page.getByRole('table',{name:'Orders'}).getByRole('row').filter({hasText:'#1045'}).press('Enter');
 await expect(page.getByRole('heading',{name:'#1045',exact:true})).toBeVisible();
 const tabs=page.locator('.template-order__panel h3');
 report.push({scenario:'Open order details',sections:await fonts('.template-order__panel h3')});
 await expect(page.locator('.template-order__panel').getByRole('heading',{name:'Activity'})).toBeVisible();
 await shot('order-activity');
 await open('/templates/team-board');
 report.push({scenario:'Team board avatars',avatars:await fonts('.template-board__presence [data-slot="avatar"],.ts-avatar-stack__more')});
 await page.getByRole('button',{name:'Mention a member'}).click();
 await expect(page.getByRole('menu',{name:'Mention'})).toBeVisible();
 report.push({scenario:'Mention menu',avatars:await fonts('[role="menu"] [data-slot="avatar"]')}); await shot('team-mentions');
 await page.keyboard.press('Escape');
 const waterfall=page.getByRole('treegrid',{name:'Research the Riyadh home-goods market'});
 await waterfall.getByRole('row').nth(1).press('Enter');
 await expect(page.getByRole('dialog',{name:'Step details'})).toBeVisible();
 report.push({scenario:'Waterfall details',text:await fonts('.ts-wf-detail__label,.ts-wf-tick,.ts-wf-dur,.ts-wf-row__sub,.ts-wf-out__meta,.ts-wf-out__url,.ts-wf-out__action')}); await shot('waterfall-details');
 await page.keyboard.press('Escape');
 await open('/components/ChatReply'); report.push({scenario:'Markdown reply',text:await fonts('.ts-chat-reply__markdown h1,.ts-chat-reply__markdown h2,.ts-chat-reply__markdown p,.ts-chat-reply__markdown :not(pre)>code')}); await shot('markdown-reply');
 const touchContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const touch=await touchContext.newPage(); await open('/templates/chat','en','light',touch);
 const textbox=touch.locator('.ts-chat__textarea');
 await textbox.fill('Please check order 1044');
 report.push({scenario:'Coarse pointer composer',coarse:await touch.evaluate(()=>matchMedia('(pointer: coarse)').matches),font:await textbox.evaluate(e=>getComputedStyle(e).fontSize),value:await textbox.inputValue()});
 await shot('chat-touch',touch); await touchContext.close();
 for(const route of ['/dashboards/home','/templates/settings']){await open(route,'ar','dark'); await page.setViewportSize({width:390,height:844}); report.push({scenario:'Dark Arabic mobile',route,offScale:await audit(route.startsWith('/dashboards/')?'.dashboard-panel':'.template-shell'),dimensions:await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}))});await shot(route.split('/').pop()+'-ar-dark');}
}finally{await writeFile(out+'/current-compact-live.json',JSON.stringify(report,null,2));await browser.close();}
console.log(JSON.stringify(report,null,2));
