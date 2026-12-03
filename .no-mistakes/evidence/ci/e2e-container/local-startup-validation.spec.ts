import { test, expect } from "@playwright/test";
import { openPreview } from "./helpers/preview";
test("built preview hydrates and accepts a keyboard interaction", async ({ page }) => {
 await openPreview(page, {locale:"en",direction:"ltr",theme:"light"}, "/components/Switch");
 const control=page.getByRole("region",{name:"Switch states"}).getByRole("switch").nth(1);
 await expect(control).toHaveAttribute("aria-checked","false");
 await control.focus(); await page.keyboard.press("Space");
 await expect(control).toHaveAttribute("aria-checked","true");
 await page.screenshot({path:process.env.LOCAL_SCREENSHOT,fullPage:true});
});
