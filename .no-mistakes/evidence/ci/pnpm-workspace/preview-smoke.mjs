import { chromium, expect } from '@playwright/test';
const evidence='~/.no-mistakes/evidence/01M8XA56E8QM80K6XTSHEBN524';
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto('http://127.0.0.1:5198/components/Switch?locale=en&dir=ltr&theme=light');
 await expect(page.locator('html')).toHaveAttribute('data-hydrated','true');
 const switches=page.getByRole('region',{name:'Switch states'}).getByRole('switch');
 await expect(switches).toHaveCount(3);
 await expect(switches.nth(1)).toHaveAttribute('aria-checked','false');
 await switches.nth(1).focus(); await page.keyboard.press('Space');
 await expect(switches.nth(1)).toHaveAttribute('aria-checked','true');
 await expect(switches.nth(2)).toBeDisabled();
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:evidence+'/pnpm-preview-switch.png',fullPage:true});
 console.log('Built preview served through pnpm filter; Switch hydrated, Space toggled false to true, disabled switch remained disabled. Screenshot: pnpm-preview-switch.png');
} finally {await browser.close();}
