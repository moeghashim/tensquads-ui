import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
const evidence='~/.no-mistakes/evidence/01M9D69AZ7HKMQRQZ4EE4WQSQC';
const browser=await chromium.launch();
const results=[];
try {
 for(const mode of ['controlled','uncontrolled','context']) {
  for(const dir of ['ltr','rtl']) {
   const ar=dir==='rtl';
   const page=await browser.newPage({viewport:{width:ar?390:1100,height:850},colorScheme:ar?'dark':'light'});
   try {
    await page.goto(`http://127.0.0.1:5195/?mode=${mode}&dir=${dir}&theme=${ar?'dark':'light'}`);
    await page.getByRole('button',{name:ar?'الأعمدة':'Columns',exact:true}).click();
    const panel=page.getByRole('dialog',{name:ar?'الأعمدة':'Columns',exact:true});
    const group=panel.getByRole('radiogroup',{name:ar?'كثافة الصفوف':'Row density',exact:true});
    const comfortable=group.getByRole('radio',{name:ar?'مريح':'Comfortable',exact:true});
    const compact=group.getByRole('radio',{name:ar?'مضغوط':'Compact',exact:true});
    const output=page.getByRole('status');
    const grid=page.getByRole('grid',{name:'Synthetic products'});
    await expect(comfortable).toHaveAttribute('aria-checked','true');
    await expect(compact).toHaveAttribute('aria-checked','false');
    expect(await group.getByRole('radio').evaluateAll(es=>es.filter(e=>e.tabIndex===0).length)).toBe(1);
    await expect(output).toHaveText('[]');
    await comfortable.click();
    await expect(output).toHaveText('[]');
    await comfortable.press('Tab');
    expect(await group.evaluate(el=>el.contains(document.activeElement))).toBe(false);
    await page.keyboard.press('Shift+Tab');
    await expect(comfortable).toBeFocused();
    await page.keyboard.press(ar?'ArrowLeft':'ArrowRight');
    await expect(compact).toBeFocused();
    await expect(compact).toHaveAttribute('aria-checked','true');
    await expect(comfortable).toHaveAttribute('aria-checked','false');
    await expect(grid).toHaveAttribute('data-density','compact');
    await expect(output).toHaveText('["compact"]');
    await compact.click();
    await expect(output).toHaveText('["compact"]');
    await compact.press('Tab');
    expect(await group.evaluate(el=>el.contains(document.activeElement))).toBe(false);
    await page.keyboard.press('Shift+Tab');
    await expect(compact).toBeFocused();
    expect(await group.evaluate(el=>getComputedStyle(el).direction)).toBe(dir);
    const bounds=await panel.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x+bounds.width).toBeLessThanOrEqual(ar?390:1100);
    await page.screenshot({path:`${evidence}/density-${mode}-${dir}-compact.png`});
    await page.keyboard.press(ar?'ArrowRight':'ArrowLeft');
    await expect(comfortable).toBeFocused();
    await expect(comfortable).toHaveAttribute('aria-checked','true');
    await expect(grid).toHaveAttribute('data-density','comfortable');
    await expect(output).toHaveText('["compact","comfortable"]');
    await compact.click();
    await expect(output).toHaveText('["compact","comfortable","compact"]');
    await expect(grid).toHaveAttribute('data-density','compact');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await page.getByRole('button',{name:ar?'الأعمدة':'Columns',exact:true}).click();
    await expect(compact).toHaveAttribute('aria-checked','true');
    await expect(output).toHaveText('["compact","comfortable","compact"]');
    results.push({mode,dir,result:'pass',observed:'Exclusive radio state; one Tab stop before and after selection; direction-aware arrows; grid density follows; exactly one callback per change and none for current selection; retained after reopening; panel fits viewport.'});
   } finally {await page.close();}
  }
 }
 console.log(JSON.stringify(results,null,2));
 await writeFile(`${evidence}/density-live-results.json`,JSON.stringify(results,null,2));
} finally {await browser.close();}
