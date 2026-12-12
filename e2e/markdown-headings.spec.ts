import { expect, test } from "@playwright/test";
import { markdownPath } from "../apps/preview/src/markdown-path";
import { mascotMotionPath } from "../apps/preview/src/mascot-motion-copy";
import { designGuidePath, foundationNames, referenceSections } from "../apps/preview/src/reference";
import { filterRoutes } from "./helpers/e2e-filters";
import { openPreview } from "./helpers/preview";

const routes = [
	"/foundations",
	...foundationNames.map((name) => `/foundations/${name}`),
	mascotMotionPath,
	designGuidePath,
	...referenceSections.map(({ path }) => path),
	"/get-started",
];

function markdownHeadings(markdown: string) {
	const headings: { level: number; text: string }[] = [];
	let fence: string | undefined;
	for (const line of markdown.split(/\r?\n/)) {
		const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
		if (marker) {
			if (!fence) fence = marker;
			else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined;
			continue;
		}
		if (fence) continue;
		const match = /^(#{1,3})\s+(.+)$/.exec(line);
		if (!match?.[1] || !match[2]) continue;
		headings.push({
			level: match[1].length,
			text: match[2]
				.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
				.replace(/[`*]/g, "")
				.replace(/\s+/g, " ")
				.trim(),
		});
	}
	return headings;
}

for (const route of filterRoutes(routes, (route) => route)) {
	test(`${route} Markdown headings match the rendered main content`, async ({ page, request }) => {
		await openPreview(page, { locale: "en", direction: "ltr", theme: "light" }, route);
		const main = page.getByRole("main");
		await expect(main.getByRole("heading", { level: 1 }).first()).toBeVisible();
		const htmlHeadings = await main.getByRole("heading").evaluateAll((elements) =>
			elements
				.filter((element) => /^H[1-3]$/.test(element.tagName))
				.map((element) => ({
					level: Number(element.tagName.slice(1)),
					text: (element.textContent ?? "").replace(/\s+/g, " ").trim(),
				})),
		);
		if (route === "/get-started") {
			// The static twin includes the first step from both interactive paths.
			const newApp = htmlHeadings.findIndex(({ level, text }) => level === 2 && text === "New app");
			expect(newApp).toBeGreaterThan(-1);
			await main.getByRole("radio", { name: "Existing app" }).click();
			const existing = main.getByRole("heading", { level: 2, name: "Existing app" });
			await expect(existing).toBeVisible();
			htmlHeadings.splice(newApp + 1, 0, { level: 2, text: await existing.innerText() });
		}
		const response = await request.get(markdownPath(route));
		expect(response.ok()).toBe(true);
		expect(markdownHeadings(await response.text())).toEqual(htmlHeadings);
	});
}
