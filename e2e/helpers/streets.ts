import type { Page } from "@playwright/test";

/** No request reaches the map host, so every map shows its plain ground. Returns the requests that were stopped. */
export async function blockStreets(page: Page): Promise<string[]> {
	const stopped: string[] = [];
	await page.context().route("https://tiles.openfreemap.org/**", async (route) => {
		stopped.push(route.request().url());
		await route.abort();
	});
	return stopped;
}
