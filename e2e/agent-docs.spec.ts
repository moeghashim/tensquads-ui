import { expect, test } from "@playwright/test";
import { catalogGroups } from "../apps/preview/src/catalog-groups";
import { filterRoutes } from "./helpers/e2e-filters";

const markdownType = "text/markdown; charset=utf-8";
const textType = "text/plain; charset=utf-8";

const siteOrigin = "https://tensquads-ui-preview.moe-678.workers.dev";

test("the sitemap lists every page and the full document follows one order", async ({ request }) => {
	test.slow();
	const indexResponse = await request.get("/llms.txt?locale=ar");
	expect(indexResponse.ok()).toBe(true);
	expect(indexResponse.headers()["content-type"]).toBe(textType);
	const index = await indexResponse.text();
	expect(index).toMatch(/^# tensquads UI: start here\n\n.+/);
	expect(Buffer.byteLength(index)).toBeLessThanOrEqual(20 * 1024);
	const links = Array.from(index.matchAll(/^- \[[^\]]+\]\((https:\/\/[^)]+\.md)\): .+$/gm), ([, url]) => new URL(url));
	const repositoryTargets = links.filter((target) => target.origin !== siteOrigin);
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

	const sitemap = await request.get("/sitemap.xml");
	expect(sitemap.headers()["content-type"]).toBe("application/xml; charset=utf-8");
	const paths = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => {
		const { pathname } = new URL(url);
		return pathname === "/" ? "/index.md" : `${pathname}.md`;
	});
	expect(paths).toEqual(
		expect.arrayContaining([
			"/index.md",
			"/foundations/guide.md",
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
	for (const target of links.filter((link) => link.origin === siteOrigin)) {
		expect(paths, target.href).toContain(target.pathname);
	}

	const fullResponse = await request.get("/llms-full.txt");
	expect(fullResponse.ok()).toBe(true);
	expect(fullResponse.headers()["content-type"]).toBe(textType);
	const full = await fullResponse.text();
	const selectedPaths = filterRoutes(paths, (path) => (path === "/index.md" ? "/" : path.slice(0, -3)));
	for (const path of selectedPaths) {
		const response = await request.get(path);
		expect(response.ok(), path).toBe(true);
		expect(response.headers()["content-type"], path).toBe(markdownType);
		const body = (await response.text()).trim();
		expect(body, path).toMatch(/^# /);
		expect(full, path).toContain(body);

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

test("the home page leads to the start page", async ({ request }) => {
	const html = await (await request.get("/")).text();
	const [head, body] = html.split("<body");
	const start = head!.indexOf('href="/start.md"');
	expect(start).toBeGreaterThan(-1);
	const firstAsset = head!.search(/<style|<script|rel="stylesheet"|rel="modulepreload"/);
	expect(firstAsset).toBeGreaterThan(start);
	expect(body).toContain('href="/start.md"');
	const twin = (await (await request.get("/index.md")).text()).split("\n").slice(0, 8).join("\n");
	expect(twin).toContain("(/start.md)");
	expect(twin).toContain("(/llms.txt)");
});

test("the start text answers at each start address", async ({ request }) => {
	const start = await request.get("/start.md");
	expect(start.headers()["content-type"]).toBe(markdownType);
	const text = await start.text();
	expect(Buffer.byteLength(text)).toBeLessThanOrEqual(5 * 1024);
	for (const path of ["/AGENTS.md", "/agents.md", "/skill.md", "/start.md?locale=ar"]) {
		expect(await (await request.get(path)).text(), path).toBe(text);
	}
	const data = await request.get("/components.json");
	expect(data.headers()["content-type"]).toBe("application/json; charset=utf-8");
	const { components } = (await data.json()) as { components: { name: string; import: string }[] };
	expect(components.map(({ name }) => name)).toContain("ApprovalCard");
});

test("an unknown path that asks for text gets the closest pages with status 404", async ({ request }) => {
	for (const [path, accept] of [
		["/components/ApprovalCards.md", "*/*"],
		["/components/ApprovalCards", "text/markdown"],
		["/components/ApprovalCards", "text/plain"],
		["/components/ApprovalCards", "text/plain, */*;q=0.1"],
		["/components/ApprovalCards", "text/plain, text/html;q=0"],
	] as const) {
		const response = await request.get(path, { headers: { Accept: accept } });
		expect(response.status(), path).toBe(404);
		expect(response.headers()["content-type"], path).toBe(textType);
		const body = await response.text();
		expect(body, path).toContain("/components/ApprovalCard.md");
		expect(body, path).not.toContain("<html");
		expect(Buffer.byteLength(body)).toBeLessThan(600);
	}
});

test("start files have no HTML routes and unknown responses vary by Accept", async ({ request }) => {
	for (const path of ["/start", "/AGENTS", "/agents", "/skill"]) {
		const text = await request.get(path, { headers: { Accept: "text/markdown" } });
		expect(text.status(), path).toBe(404);
		expect(text.headers()["content-type"], path).toBe(textType);
		expect(text.headers().vary, path).toContain("Accept");
		const html = await request.get(path, { headers: { Accept: "text/html" } });
		expect(html.headers()["content-type"], path).toContain("text/html");
		expect(html.headers().vary, path).toContain("Accept");
	}
});

test("a known page answers with Markdown only when the client asks for it", async ({ request }) => {
	for (const [path, twin] of [
		["/components/ApprovalCard", "/components/ApprovalCard.md"],
		["/components/ApprovalCard?locale=ar", "/components/ApprovalCard.md?locale=ar"],
		["/", "/index.md"],
	] as const) {
		for (const accept of ["text/markdown", "text/markdown, text/html, */*", "text/plain, text/html"]) {
			const response = await request.get(path, { headers: { Accept: accept } });
			expect(response.status(), path).toBe(200);
			expect(response.headers()["content-type"], path).toBe(markdownType);
			expect(response.headers().vary, path).toContain("Accept");
			expect(await response.text(), path).toBe(await (await request.get(twin)).text());
		}
	}
	for (const accept of [
		"*/*",
		"text/html,application/xhtml+xml,*/*;q=0.8",
		"text/html, text/markdown;q=0.5",
		"text/plain, */*",
		"text/plain;q=0",
		"text/markdown;q=0, text/plain;q=0",
		"text/plain;q=0.5, text/html",
	]) {
		const response = await request.get("/components/ApprovalCard", { headers: { Accept: accept } });
		expect(response.status(), accept).toBe(200);
		expect(response.headers()["content-type"], accept).toContain("text/html");
		expect(response.headers().vary, accept).toContain("Accept");
	}
});
