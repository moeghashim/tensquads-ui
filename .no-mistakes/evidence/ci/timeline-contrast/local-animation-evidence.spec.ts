import { writeFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openPreview, waitForAnimationsToSettle } from "./helpers/preview";

const evidence = "~/.no-mistakes/evidence/01M8XWREQ1ZG45WWWTRWZNCKNE";

  for (const locale of ["en", "ar"] as const) {
    for (const theme of ["light", "dark"] as const) {
test(`local streaming replay and language restart settle before axe ${locale}/${theme}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width: 1440, height: 900 });
      await openPreview(page, { locale, theme, direction: locale === "ar" ? "rtl" : "ltr" });
      await waitForAnimationsToSettle(page);
      const controls = page.locator(".stream-demo__controls");
      await controls.getByRole("button").click();
      const hiddenOnReplay = await page.locator('.stream-reveal[data-shown="false"]').count();
      expect(hiddenOnReplay).toBeGreaterThan(0);
      await waitForAnimationsToSettle(page);
      await expect(page.locator('.stream-code__line[aria-hidden="false"]')).toHaveCount(7);
      await expect(page.locator('.stream-reveal[data-shown="false"]')).toHaveCount(0);
      const pending = await page.evaluate(() => document.getAnimations().filter(a => a.playState === "running" && a.playbackRate !== 0 && Number.isFinite(a.effect?.getTiming().iterations)).length);
      expect(pending).toBe(0);
      const axe = await new AxeBuilder({ page }).include(".stream-demo").analyze();
      expect(axe.violations).toEqual([]);
      await page.locator(".stream-demo").screenshot({ path: `${evidence}/stream-${locale}-${theme}.png` });
      await controls.getByRole("radio", { name: locale === "en" ? "العربية" : "English", exact: true }).click();
      const hiddenOnLanguageChange = await page.locator('.stream-reveal[data-shown="false"]').count();
      expect(hiddenOnLanguageChange).toBeGreaterThan(0);
      await waitForAnimationsToSettle(page);
      await expect(page.locator(".stream-screen")).toHaveAttribute("lang", locale === "en" ? "ar" : "en");
      await expect(page.locator('.stream-code__line[aria-hidden="false"]')).toHaveCount(7);
      const switchedAxe = await new AxeBuilder({ page }).include(".stream-demo").analyze();
      expect(switchedAxe.violations).toEqual([]);
      await writeFile(`${evidence}/stream-observations-${locale}-${theme}.json`, JSON.stringify({ locale, theme, hiddenOnReplay, hiddenOnLanguageChange, finiteRunningAfterSettle: pending, replayViolations: axe.violations, languageSwitchViolations: switchedAxe.violations }, null, 2));
});
    }
  }
