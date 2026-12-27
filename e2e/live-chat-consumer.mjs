// Run against a generated app with no model key, started with next dev --webpack.
// pnpm exec node e2e/live-chat-consumer.mjs http://127.0.0.1:3000
import { chromium, expect } from "@playwright/test";
import { axeBuilder } from "./helpers/axe.ts";

const browser = await chromium.launch();
try {
	const context = await browser.newContext();
	const page = await context.newPage();
	await page.goto(process.argv[2]);
	// A warm reload can load OpenUI devtools before Next hydrates the document.
	await page.reload();
	const question = "How did sales go this week?";
	const starter = page.getByRole("button", { name: question });
	await starter.click();
	const log = page.getByRole("log");
	await expect(log.getByText(question, { exact: true })).toBeVisible();
	await expect(log.getByText("Sales by day in SAR").first()).toBeVisible();
	await expect(log.getByText("These are sample replies.")).toBeVisible();
	await expect(starter).toHaveCount(0);
	expect((await axeBuilder(page).analyze()).violations).toEqual([]);
} finally {
	await browser.close();
}
