import { expect, test } from "@playwright/test";
import { catalogGroups } from "../apps/preview/src/catalog-groups";
import { filterRoutes } from "./helpers/e2e-filters";

const markdownType = "text/markdown; charset=utf-8";
const textType = "text/plain; charset=utf-8";

test("the agent index covers every page and the full document follows index order", async ({ request }) => {
	test.slow();
	const indexResponse = await request.get("/llms.txt?locale=ar");
	expect(indexResponse.ok()).toBe(true);
	expect(indexResponse.headers()["content-type"]).toBe(textType);
	const index = await indexResponse.text();
	expect(index).toMatch(/^# tensquads design system\n\n> .+/);
	expect(index).toContain(
		"## Start here\n\n- [Design guide](https://tensquads-ui-preview.moe-678.workers.dev/foundations/guide.md): Read this before you build a screen\n",
	);
	const targets = Array.from(
		index.matchAll(/^- \[[^\]]+\]\((https:\/\/[^)]+\.md)\): .+$/gm),
		([, url]) => new URL(url),
	);
	const siteOrigin = "https://tensquads-ui-preview.moe-678.workers.dev";
	const repositoryTargets = targets.filter((target) => target.origin !== siteOrigin);
	expect(repositoryTargets.map((target) => target.href).sort()).toEqual(
		[
			".agents/skills/tensquads-ui/SKILL.md",
			"packages/ui/src/icons/Icon.md",
			"design/agent-ui/data-display.md",
			"packages/ui/src/openui/TensquadsRenderer.md",
			"packages/ui/src/fonts/README.md",
		]
			.map((path) => `https://github.com/moeghashim/tensquads-ui/blob/main/${path}`)
			.sort(),
	);
	const paths = [
		...new Set(targets.filter((target) => target.origin === siteOrigin).map((target) => target.pathname)),
	];
	expect(paths[0]).toBe("/foundations/guide.md");
	expect(paths).toEqual(
		expect.arrayContaining([
			"/index.md",
			"/foundations.md",
			"/foundations/colour.md",
			"/foundations/mascots/motion.md",
			"/components.md",
			"/components/Node.md",
			"/get-started.md",
			"/reference/screens.md",
			"/reference/pages.md",
			"/reference/mascot-states.md",
			"/nodes.md",
			"/nodes/support.md",
			"/nodes/orders.md",
			"/nodes/onboarding.md",
			"/workflows.md",
			"/chat.md",
			"/dashboards/home.md",
			"/dashboards/admin.md",
		]),
	);
	expect(paths.some((path) => path.startsWith("/reference/screens/"))).toBe(true);
	expect(paths.some((path) => path.startsWith("/reference/pages/"))).toBe(true);
	expect(index.split("\n").filter((line) => line.startsWith("- ["))).toHaveLength(targets.length);

	const fullResponse = await request.get("/llms-full.txt");
	expect(fullResponse.ok()).toBe(true);
	expect(fullResponse.headers()["content-type"]).toBe(textType);
	const full = await fullResponse.text();
	const selectedPaths = filterRoutes(paths, (path) => (path === "/index.md" ? "/" : path.slice(0, -3)));
	let offset = 0;
	for (const path of selectedPaths) {
		const response = await request.get(path);
		expect(response.ok(), path).toBe(true);
		expect(response.headers()["content-type"], path).toBe(markdownType);
		const body = (await response.text()).trim();
		expect(body, path).toMatch(/^# /);
		const position = full.indexOf(body, offset);
		expect(position, path).toBeGreaterThanOrEqual(offset);
		offset = position + body.length;

		const htmlPath = path === "/index.md" ? "/" : path.slice(0, -3);
		const html = await request.get(htmlPath);
		expect(html.ok(), htmlPath).toBe(true);
		expect(await html.text(), htmlPath).toContain(`rel="alternate" type="text/markdown" href="${path}"`);
	}
});

test("Markdown twins preserve source content and the HTML locale", async ({ page, request }) => {
	const forNode = await request.get("/components/Node.md");
	expect(await forNode.text()).toContain("Node is without an OpenUI definition");
	const enCount = new Intl.NumberFormat("en-US");
	const arCount = new Intl.NumberFormat("ar-EG-u-nu-arab");
	const actionsCount = catalogGroups.actions.length;
	const componentsEn = await request.get("/components.md");
	expect(await componentsEn.text()).toContain(`## Actions (${enCount.format(actionsCount)})`);
	const componentsAr = await request.get("/components.md?locale=ar");
	expect(await componentsAr.text()).toContain(`## الإجراءات (${arCount.format(actionsCount)})`);
	const colour = await request.get("/foundations/colour.md");
	expect(await colour.text()).toContain("| `--ts-canvas` | `#f3f3f3` | `#161616` |");
	const setup = await request.get("/get-started.md");
	expect(await setup.text()).toContain('@import "@tensquads/ui/tokens.css"');
	const chat = await request.get("/chat.md");
	expect(await chat.text()).toContain("Set up a store for me");
	const states = await request.get("/reference/mascot-states.md");
	expect(await states.text()).toContain(
		"# Meet the squad\n\nThirteen squadmates, each named after a place and each shaped by it. Below, every squadmate in all ten Agent loop states.\n\n- 13 squadmates\n- 10 states\n- 130 portraits",
	);
	const statesAr = await request.get("/reference/mascot-states.md?locale=ar");
	expect(await statesAr.text()).toContain("- ١٣ زميلًا\n- ١٠ حالات\n- ١٣٠ صورة");
	const motion = await request.get("/foundations/mascots/motion.md");
	const motionText = await motion.text();
	expect(motionText).toContain("`SQUADMATE_PARTS` is deprecated");
	expect(motionText).not.toContain("sm-arm-l");
	expect(motionText).not.toContain("drawing units");

	await page.goto("/?locale=ar");
	const expectedHref = "/index.md?locale=ar";
	await expect(page.locator('head link[rel="alternate"][type="text/markdown"]')).toHaveAttribute("href", expectedHref);
	const visibleLink = page.getByRole("link", { name: "عرض بصيغة Markdown" });
	await expect(visibleLink).toBeVisible();
	await expect(visibleLink).toHaveAttribute("href", expectedHref);
	const arabic = await request.get(expectedHref);
	expect(arabic.headers()["content-type"]).toBe(markdownType);
	const arabicText = await arabic.text();
	expect(arabicText).toMatch(/^# فريقك كله على شاشة واحدة/);
	expect(arabicText).toContain("مكوّنات حقيقية بلغتين ومظهرين.");
	expect(await (await request.get("/foundations/colour.md?locale=ar")).text()).toContain("الألوان");
});

test("shadow Markdown retains both source theme values in each locale and the full document", async ({ request }) => {
	for (const path of ["/foundations/shadow.md", "/foundations/shadow.md?locale=ar", "/llms-full.txt"]) {
		const response = await request.get(path);
		expect(response.ok(), path).toBe(true);
		expect(await response.text(), path).toContain(
			"| `--ts-shadow-hairline` | `0 0 0 1px #00000014` | `0 0 0 0.5px #ffffff1f` |",
		);
	}
});

test("Markdown endpoints support HEAD and report unknown paths", async ({ request }) => {
	const head = await request.head("/components/Node.md");
	expect(head.ok()).toBe(true);
	expect(head.headers()["content-type"]).toBe(markdownType);
	expect(await head.text()).toBe("");
	expect((await request.get("/components/missing.md")).status()).toBe(404);
});
