// Self-check for the comp. Run: node apps/preview/.impeccable/mocks/super-admin/check.mjs
import assert from "node:assert/strict";
import { mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "/Users/moeghashim/tensquads-ui/node_modules/@playwright/test/index.mjs";

const here = new URL(".", import.meta.url).pathname;
const url = "file://" + here + "index.html";
mkdirSync(here + "shots", { recursive: true });
let AxeBuilder = null;
try {
	AxeBuilder = createRequire("/Users/moeghashim/tensquads-ui/package.json")("@axe-core/playwright").default;
} catch {}

const results = [];
const consoleErrors = [];
const browser = await chromium.launch();
async function open(hash = "stores", width = 1440, scheme = "light", extra = {}) {
	const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, ...extra });
	const page = await context.newPage();
	page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
	page.on("pageerror", (e) => consoleErrors.push(String(e)));
	await page.goto(`${url}#${hash}`);
	await page.evaluate(() => document.fonts.ready);
	return page;
}
async function step(name, fn) {
	try {
		await fn();
		results.push(["pass", name]);
	} catch (error) {
		results.push(["FAIL", name, String(error.message).split("\n").slice(0, 6).join(" | ")]);
	}
}
const tileValue = (page, label) => page.locator(".ts-stat-tile", { has: page.getByText(label, { exact: true }) }).locator(".ts-stat-tile__value").innerText();
const firstCells = (page) => page.locator("#table tbody tr td:first-child strong").allInnerTexts();
const settle = (page) => page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
const shot = async (page, name) => {
	await settle(page);
	await page.mouse.move(0, 0);
	await page.screenshot({ path: `${here}shots/${name}.png`, fullPage: true });
};

await step("totals", async () => {
	const p = await open();
	assert.equal(await tileValue(p, "Sales to date"), "$1,303,330");
	assert.equal(await tileValue(p, "Plan revenue"), "$1,294");
	assert.equal(await tileValue(p, "Cost this month"), "$606.30");
	assert.equal(await tileValue(p, "Servers running"), "23 of 24");
	assert.equal(await tileValue(p, "Errors"), "47");
	await p.getByText("9 stores. 3 need you now.").waitFor();
	await p.getByText("$606.30 of $1,294 plan revenue").waitFor();
	await p.getByText("Costs $22.20 more than its plan pays this month. Models are 79% of the cost.").waitFor();
	await p.context().close();
});
await step("lenses, default sort", async () => {
	const p = await open();
	const first = { Overview: "Harbor Grill", Sales: "Olive & Thyme", Cost: "Casa Verde", Servers: "Harbor Grill", Errors: "Harbor Grill" };
	for (const [lens, name] of Object.entries(first)) {
		await p.getByRole("radio", { name: lens }).click();
		assert.equal((await firstCells(p))[0], name, lens);
		assert.equal(await p.locator("#table th[aria-sort]").count(), 1);
		assert.equal((await firstCells(p)).length, 9);
	}
	await p.getByRole("radio", { name: "Errors" }).press("ArrowRight");
	assert.equal(await p.getByRole("radio", { name: "Overview" }).getAttribute("aria-checked"), "true");
	await p.context().close();
});
await step("sort by header", async () => {
	const p = await open();
	const head = p.getByRole("button", { name: "Store", exact: true }).and(p.locator(".sort"));
	await head.click();
	assert.equal((await firstCells(p))[0], "Casa Verde");
	assert.equal(await p.locator("#table th[aria-sort]").getAttribute("aria-sort"), "ascending");
	await head.click();
	assert.equal(await p.locator("#table th[aria-sort]").getAttribute("aria-sort"), "descending");
	assert.equal((await firstCells(p))[0], "Saffron House");
	await p.context().close();
});
await step("search keeps across lenses, empty state clears", async () => {
	const p = await open();
	const search = p.getByRole("searchbox", { name: "Search stores" });
	await search.fill("harbor");
	assert.deepEqual(await firstCells(p), ["Harbor Grill"]);
	await p.getByRole("radio", { name: "Cost" }).click();
	assert.deepEqual(await firstCells(p), ["Harbor Grill"]);
	await search.fill("zzz");
	await p.getByRole("button", { name: "Clear search" }).click();
	assert.equal((await firstCells(p)).length, 9);
	await p.context().close();
});
await step("needs-you buttons move focus to the section", async () => {
	const p = await open();
	await p.getByRole("button", { name: "See cost: Saffron House" }).click();
	assert.equal(await p.evaluate(() => document.activeElement.id), "cost");
	await p.goto(url + "#stores");
	await p.getByRole("button", { name: "Fix: Harbor Grill" }).click();
	assert.equal(await p.evaluate(() => document.activeElement.id), "problem");
	await p.context().close();
});
await step("row click and keyboard open the store", async () => {
	const p = await open();
	await p.locator('tr[data-row="little-plum"]').focus();
	await p.keyboard.press("Enter");
	await p.getByRole("heading", { level: 1, name: /Little Plum/ }).waitFor();
	await p.getByRole("button", { name: "Stores", exact: true }).first().click();
	await p.locator('tr[data-row="cedar-coffee"] td').nth(2).click();
	await p.getByRole("heading", { level: 1, name: /Cedar Coffee/ }).waitFor();
	await p.context().close();
});
await step("restart flow updates store, home and sidebar", async () => {
	const p = await open("store-harbor-grill");
	await p.getByRole("button", { name: "Restart squad server" }).click();
	await p.getByRole("button", { name: "Restarting" }).waitFor();
	await p.getByText("The squad server is running. 6 orders were picked up.", { exact: true }).first().waitFor();
	await p.locator(".ts-alert-banner--success").waitFor();
	await p.locator("h1 .ts-badge", { hasText: "Healthy" }).waitFor();
	await p.getByRole("button", { name: "Stores", exact: true }).first().click();
	await p.getByText("9 stores. 2 need you now.").waitFor();
	assert.equal(await tileValue(p, "Servers running"), "24 of 24");
	assert.equal(await p.locator(".ts-sidebar .ts-sidebar-count").innerText().then((t) => t[0]), "2");
	assert.equal(await p.locator(".needs li").count(), 2);
	await p.context().close();
});
await step("view only: banner, offline squad, disabled approvals, no cost figures", async () => {
	const p = await open("store-harbor-grill");
	await p.getByRole("button", { name: "View as owner", exact: true }).click();
	await p.getByText("Viewing Harbor Grill as its owner, Daniel Reyes").waitFor();
	assert.match(await p.locator("#countdown").innerText(), /^59:5\d$/);
	await p.getByText("Your squad is offline. Orders are waiting.").waitFor();
	await p.getByText("You are viewing only. Allow changes to approve.").waitFor();
	assert.equal(await p.locator(".ts-approval-card button:disabled").count(), 4);
	const text = await p.locator(".main").innerText();
	assert.doesNotMatch(text, /Plan|Cost|We pay|We keep|168\.90|399/);
	await shot(p, "owner-harbor-grill-view-only");
	await p.context().close();
});
await step("dialog: required reason, trap, Escape, focus return", async () => {
	const p = await open("owner-harbor-grill");
	const trigger = p.getByRole("button", { name: "Allow changes" });
	await trigger.click();
	const dialog = p.getByRole("dialog", { name: "Allow changes in Harbor Grill?" });
	await dialog.waitFor();
	for (let i = 0; i < 5; i++) {
		await p.keyboard.press("Tab");
		assert.ok(await p.evaluate(() => !!document.activeElement.closest("#ask")), "focus left the dialog");
	}
	await p.keyboard.press("Escape");
	await dialog.waitFor({ state: "hidden" });
	assert.equal(await p.evaluate(() => document.activeElement.textContent), "Allow changes");
	await trigger.click();
	await dialog.getByRole("button", { name: "Allow changes" }).click();
	await dialog.getByText("Write a short reason first.").waitFor();
	await settle(p);
	await shot(p, "dialog-allow-changes");
	await p.context().close();
});
await step("changes on, approve, leave, log row", async () => {
	const p = await open("store-harbor-grill");
	await p.getByRole("button", { name: "View as owner", exact: true }).click();
	await p.getByRole("button", { name: "Allow changes" }).click();
	await p.getByRole("textbox", { name: "Why do you need to make changes?" }).fill("Refund a missing dish");
	await p.keyboard.press("Enter");
	await p.getByText("Changes are on", { exact: true }).waitFor();
	await shot(p, "owner-harbor-grill-changes-on");
	await p.getByRole("button", { name: "Approve: Refund" }).click();
	await p.getByText("Approved", { exact: true }).waitFor();
	await p.getByRole("button", { name: "Leave" }).click();
	assert.equal(await p.evaluate(() => document.activeElement.tagName), "H1");
	await p.getByRole("cell", { name: "22 Dec, 14:20" }).waitFor();
	await p.getByRole("button", { name: "Access log" }).click();
	const row = p.locator("tbody tr").first();
	assert.match(await row.innerText(), /Moe Ghashim\s+Harbor Grill\s+22 Dec, 14:20\s+Made changes\s+Refund a missing dish\s+\d+ sec/);
	await shot(p, "access-log");
	await p.context().close();
});
await step("browser back ends the session and logs it", async () => {
	const p = await open("stores");
	await p.getByRole("button", { name: "View as owner: Cedar Coffee" }).click();
	await p.locator(".viewbar").waitFor();
	await p.goBack();
	await p.getByRole("heading", { level: 1, name: "Stores" }).waitFor();
	await p.getByRole("button", { name: "Access log" }).click();
	assert.match(await p.locator("tbody tr").first().innerText(), /Cedar Coffee.*View only/s);
	await p.context().close();
});
await step("chart tooltip on focus and arrows", async () => {
	const p = await open("store-harbor-grill");
	await p.locator(".ts-bar-chart__column[tabindex='0']").focus();
	await p.keyboard.press("ArrowLeft");
	assert.match(await p.locator("[data-slot=tooltip-content]:visible").innerText(), /^21 Dec: \$/);
	await p.context().close();
});

const layoutProblems = () => {
	const out = [];
	if (document.documentElement.scrollWidth > window.innerWidth) out.push("page scroll " + document.documentElement.scrollWidth);
	const app = document.getElementById("app").getBoundingClientRect();
	for (const el of document.querySelectorAll("#app *")) {
		const r = el.getBoundingClientRect();
		if (!r.width || el.closest(".ts-data-table__scroll, .sr, .ts-sidebar-visually-hidden, .ts-visually-hidden")) continue;
		if (r.right > app.right + 1) out.push("clipped " + el.className);
		const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
		if (own && parseFloat(getComputedStyle(el).fontSize) < 12) out.push("small text " + el.className);
		if (own && el.matches(".ts-stat-tile__foot, .ts-stat-tile__value, .ts-badge, .ts-button") && el.scrollWidth > el.clientWidth + 1 && el.clientWidth) out.push("truncated " + el.textContent);
	}
	return [...new Set(out)].slice(0, 4);
};
const ids = ["olive-thyme", "harbor-grill", "saffron-house", "juniper-bakery", "cedar-coffee", "little-plum", "casa-verde", "northstar-goods", "marrow-rye"];
const screens = ["stores", "access-log", ...ids.flatMap((id) => [`store-${id}`, `owner-${id}`])];
await step("no horizontal page scroll, every screen and lens, four widths; text 12px or more", async () => {
	const bad = [];
	for (const width of [1440, 1024, 728, 390]) {
		const p = await open("stores", width);
		for (const screen of screens) {
			await p.evaluate((h) => (location.hash = h), screen);
			await p.waitForFunction((h) => location.hash === "#" + h, screen);
			await settle(p);
			const check = () => p.evaluate(layoutProblems);
			const found = await check();
			if (found.length) bad.push(`${width} ${screen}: ${found.join(", ")}`);
			if (screen === "stores") {
				for (const lens of ["Sales", "Cost", "Servers", "Errors", "Overview"]) {
					await p.getByRole("radio", { name: lens }).click();
					const inLens = await check();
					if (inLens.length) bad.push(`${width} ${lens}: ${inLens.join(", ")}`);
				}
			}
		}
		await p.context().close();
	}
	assert.deepEqual(bad, []);
});
await step("mobile menu opens, Escape returns focus, items navigate", async () => {
	const p = await open("stores", 390);
	const menu = p.getByRole("button", { name: "Open navigation" });
	await menu.click();
	await p.getByRole("dialog", { name: "TenSquads admin" }).waitFor();
	await p.keyboard.press("Escape");
	assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "Open navigation");
	await menu.click();
	await settle(p);
	const box = await p.getByRole("dialog").boundingBox();
	assert.deepEqual([box.x, box.y, box.height], [0, 0, 900], "menu is a full-height side sheet");
	await p.screenshot({ path: `${here}shots/menu-390.png` });
	await p.getByRole("dialog").getByRole("button", { name: "Access log" }).click();
	await p.getByRole("heading", { level: 1, name: "Access log" }).waitFor();
	await p.context().close();
});
await step("reduced motion: no animations", async () => {
	const p = await open("stores", 1440, "light", { reducedMotion: "reduce" });
	assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
	await p.context().close();
});

if (AxeBuilder) {
	for (const scheme of ["light", "dark"]) {
		await step(`axe ${scheme}`, async () => {
			const found = [];
			const scan = async (p, name) => {
				await settle(p);
				const { violations } = await new AxeBuilder({ page: p }).analyze();
				for (const v of violations) found.push(`${name}: ${v.id} ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(", ")}`);
			};
			for (const screen of ["stores", "access-log", "store-harbor-grill", "store-saffron-house", "store-marrow-rye", "owner-harbor-grill"]) {
				const p = await open(screen, 1440, scheme);
				await scan(p, screen);
				if (screen === "stores") {
					for (const lens of ["Sales", "Cost", "Servers", "Errors"]) {
						await p.getByRole("radio", { name: lens }).click();
						await scan(p, lens);
					}
				}
				if (screen.startsWith("owner")) {
					await p.getByRole("button", { name: "Allow changes" }).click();
					await scan(p, "dialog");
					await p.getByRole("textbox").fill("test");
					await p.keyboard.press("Enter");
					await scan(p, "changes on");
				}
				await p.context().close();
			}
			assert.deepEqual(found, []);
		});
	}
} else results.push(["skip", "axe does not resolve"]);

await step("screenshots", async () => {
	const take = async (hash, width, name, scheme = "light", before) => {
		const p = await open(hash, width, scheme);
		if (before) await before(p);
		await shot(p, name);
		await p.context().close();
	};
	await take("stores", 1440, "stores-1440");
	await take("stores", 1440, "stores-1440-dark", "dark");
	await take("stores", 1024, "stores-1024");
	await take("stores", 728, "stores-728");
	await take("stores", 390, "stores-390");
	await take("store-harbor-grill", 1440, "store-harbor-grill-1440");
	await take("store-marrow-rye", 1440, "store-marrow-rye-1440");
	await take("store-harbor-grill", 390, "store-harbor-grill-390");
	await take("owner-harbor-grill", 728, "owner-728");
	await take("owner-harbor-grill", 390, "owner-390");
	await take("owner-harbor-grill", 1440, "owner-harbor-grill-1440-dark", "dark");
	await take("owner-harbor-grill", 1440, "owner-changes-1440-dark", "dark", async (p) => {
		await p.getByRole("button", { name: "Allow changes" }).click();
		await p.getByRole("textbox").fill("test");
		await p.keyboard.press("Enter");
	});
	for (const lens of ["Sales", "Cost", "Servers", "Errors"]) {
		await take("stores", 1440, `lens-${lens.toLowerCase()}-1440`, "light", (p) => p.getByRole("radio", { name: lens }).click());
	}
});

/* Arabic. */
const AR = { sales: "إجمالي المبيعات", plans: "إيراد الباقات", cost: "تكلفة هذا الشهر", servers: "الخوادم العاملة", errors: "الأخطاء", lenses: ["نظرة عامة", "المبيعات", "التكلفة", "الخوادم", "الأخطاء"] };
/* Arabic digits and separators to ASCII, without bidi marks, so a value can be compared. */
const latin = (text) => text.replace(/[\u200e\u200f\u061c\u2066-\u2069]/g, "").replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replaceAll("٬", ",").replaceAll("٫", ".").replace(/\u00a0/g, " ");
/* Every Latin word on the screen or in a name that assistive technology reads. */
const latinWords = (p) => p.evaluate(() => {
	const roots = [document.getElementById("app"), ...document.querySelectorAll("dialog[open]"), document.getElementById("live")];
	const texts = [document.title];
	for (const root of roots) {
		texts.push(root.innerText);
		for (const el of [root, ...root.querySelectorAll("*")]) {
			for (const name of ["aria-label", "title", "placeholder", "alt", "data-tip", "data-hint"]) texts.push(el.getAttribute(name) ?? "");
			if (el.tagName === "CAPTION") texts.push(el.textContent);
		}
	}
	const rest = texts.join("\n").replaceAll("TenSquads", "").replaceAll("English", "");
	return [...new Set(rest.match(/[A-Za-z]+/g) ?? [])];
});
const arabicOnly = async (p, where) => assert.deepEqual(await latinWords(p), [], `Latin text on ${where}`);

await step("ar: copy has the same keys in both languages", async () => {
	const p = await open();
	const problems = await p.evaluate(() => {
		const out = [];
		const walk = (en, ar, path) => {
			if (typeof en !== typeof ar) return out.push("missing " + path);
			if (typeof en === "string") return en.trim() && ar.trim() ? 0 : out.push("empty " + path);
			if ("other" in en) {
				for (const k of ["one", "other"]) if (!en[k]) out.push(`en ${path}.${k}`);
				for (const k of ["zero", "one", "two", "few", "many", "other"]) if (!ar[k]) out.push(`ar ${path}.${k}`);
				return 0;
			}
			for (const k of new Set([...Object.keys(en), ...Object.keys(ar)])) walk(en[k], ar[k], path + "." + k);
			return 0;
		};
		walk(window.COPY.en, window.COPY.ar, "COPY");
		return out;
	});
	assert.deepEqual(problems, []);
	await p.context().close();
});
await step("ar: totals, plural forms, direction", async () => {
	const p = await open("stores-ar");
	assert.equal(await p.evaluate(() => `${document.documentElement.lang} ${document.documentElement.dir}`), "ar rtl");
	assert.equal(latin(await tileValue(p, AR.sales)), "1,303,330 $");
	assert.equal(latin(await tileValue(p, AR.plans)), "1,294 $");
	assert.equal(latin(await tileValue(p, AR.cost)), "606.30 $");
	assert.equal(latin(await tileValue(p, AR.servers)), "23 من 24");
	assert.equal(latin(await tileValue(p, AR.errors)), "47");
	await p.getByText("٩ متاجر. ٣ متاجر بحاجة إلى تدخّل الآن.").waitFor();
	assert.equal(await p.evaluate(() => [1, 2, 3, 11].map((n) => window.COPY.ar.storesCount[new Intl.PluralRules("ar").select(n)]).join("|")), "متجر واحد|متجران|{n} متاجر|{n} متجرًا");
	await arabicOnly(p, "stores");
	await p.context().close();
});
await step("ar: every table view, sort, search, arrows follow reading direction", async () => {
	const p = await open("stores-ar");
	const first = ["مشويات المرفأ", "زيتون وزعتر", "البيت الأخضر", "مشويات المرفأ", "مشويات المرفأ"];
	for (const [i, lens] of AR.lenses.entries()) {
		await p.getByRole("radio", { name: lens, exact: true }).click();
		assert.equal((await firstCells(p))[0], first[i], lens);
		assert.equal((await firstCells(p)).length, 9);
		await arabicOnly(p, lens);
	}
	await p.getByRole("radio", { name: "نظرة عامة" }).click();
	await p.keyboard.press("ArrowLeft");
	assert.equal(await p.getByRole("radio", { name: "المبيعات" }).getAttribute("aria-checked"), "true");
	await p.locator("[data-sort='name']").click();
	assert.equal(await p.locator("#table th[aria-sort]").getAttribute("aria-sort"), "ascending");
	await p.getByRole("searchbox").fill("المرفا");
	assert.deepEqual(await firstCells(p), ["مشويات المرفأ"]);
	await p.getByRole("searchbox").fill("لالالا");
	await p.getByRole("button", { name: "مسح البحث" }).click();
	assert.equal((await firstCells(p)).length, 9);
	await p.context().close();
});
await step("ar: restart, home agrees", async () => {
	const p = await open("store-harbor-grill-ar");
	await arabicOnly(p, "store");
	await p.getByRole("button", { name: "إعادة تشغيل خادم الفريق", exact: true }).click();
	await p.locator(".ts-alert-banner--success").waitFor();
	await arabicOnly(p, "store after restart");
	await p.getByRole("button", { name: "المتاجر", exact: true }).first().click();
	assert.equal(latin(await tileValue(p, AR.servers)), "24 من 24");
	await p.getByText("متجران بحاجة إلى تدخّل الآن.").waitFor();
	await p.context().close();
});
await step("ar: every store and owner screen has no Latin text", async () => {
	const p = await open("stores-ar");
	for (const screen of screens) {
		await p.evaluate((h) => (location.hash = h), screen + "-ar");
		await p.locator(screen.startsWith("owner-") ? ".viewbar" : "h1").first().waitFor();
		await settle(p);
		await arabicOnly(p, screen);
	}
	await p.context().close();
});
await step("ar: view as owner, with and without changes, log row", async () => {
	const p = await open("store-harbor-grill-ar");
	await p.getByRole("button", { name: "استعرض كمالك", exact: true }).click();
	assert.match(await p.locator("#countdown").innerText(), /^٥٩:٥[٠-٩]$/);
	assert.equal(await p.locator("#countdown").getAttribute("dir"), "ltr");
	assert.equal(await p.locator(".ts-approval-card button:disabled").count(), 4);
	await arabicOnly(p, "owner view only");
	await shot(p, "owner-harbor-grill-view-only-ar");
	await p.getByRole("button", { name: "السماح بالتعديل" }).click();
	await p.getByRole("dialog").getByRole("button", { name: "السماح بالتعديل" }).click();
	await p.getByText("يلزم ذكر سبب قصير أولًا.").waitFor();
	await arabicOnly(p, "dialog");
	await p.getByRole("textbox").fill("ردّ مبلغ طبق ناقص");
	await settle(p);
	await shot(p, "dialog-allow-changes-ar");
	await p.keyboard.press("Enter");
	await p.getByText("التعديل مفعّل", { exact: true }).waitFor();
	await shot(p, "owner-harbor-grill-changes-on-ar");
	await p.locator("[data-decide='approve']").first().click();
	await p.getByText("تمت الموافقة", { exact: true }).waitFor();
	await arabicOnly(p, "changes on");
	await p.getByRole("button", { name: "خروج" }).click();
	await p.getByRole("button", { name: "سجل الدخول إلى المتاجر" }).click();
	assert.match(latin(await p.locator("tbody tr").first().innerText()), /مهند غشيم\s+مشويات المرفأ\s+22 ديسمبر، 14:20\s+مع تعديلات\s+ردّ مبلغ طبق ناقص\s+(ثانية واحدة|ثانيتان|\d+ (ثوانٍ|ثانية))/);
	await arabicOnly(p, "access log");
	await shot(p, "access-log-ar");
	await p.context().close();
});
await step("switch: keeps view, sort, search, servers and focus; hash follows", async () => {
	const p = await open("store-harbor-grill");
	await p.getByRole("button", { name: "Restart squad server", exact: true }).click();
	await p.locator(".ts-alert-banner--success").waitFor();
	await p.getByRole("button", { name: "Stores", exact: true }).first().click();
	await p.getByRole("radio", { name: "Cost" }).click();
	await p.locator("[data-sort='cost']").click();
	await p.getByRole("searchbox").fill("harbor");
	const button = p.locator(".shell [data-act='lang']");
	assert.equal(await button.getAttribute("lang"), "ar");
	await button.click();
	assert.equal(await p.evaluate(() => `${document.documentElement.dir} ${location.hash} ${document.activeElement.dataset.act} ${document.activeElement.lang}`), "rtl #stores-ar lang en");
	assert.equal(await p.getByRole("radio", { name: "التكلفة" }).getAttribute("aria-checked"), "true");
	assert.equal(await p.locator("#table th[aria-sort] .sort").getAttribute("data-sort"), "cost");
	assert.equal(await p.getByRole("searchbox").inputValue(), "harbor");
	assert.deepEqual(await firstCells(p), ["مشويات المرفأ"]);
	assert.equal(latin(await tileValue(p, AR.servers)), "24 من 24");
	await p.keyboard.press("Enter");
	assert.equal(await p.evaluate(() => `${document.documentElement.dir} ${location.hash}`), "ltr #stores");
	assert.deepEqual(await firstCells(p), ["Harbor Grill"]);
	await p.context().close();
});
await step("switch: in the middle of an owner session", async () => {
	const p = await open("owner-harbor-grill");
	await p.getByRole("button", { name: "Allow changes" }).click();
	await p.getByRole("textbox").fill("سبب");
	await p.keyboard.press("Enter");
	await p.locator("[data-decide='approve']").first().click();
	await p.waitForFunction(() => document.getElementById("countdown").textContent < "59:59");
	const before = await p.locator("#countdown").innerText();
	await p.locator(".shell [data-act='lang']").click();
	assert.equal(await p.evaluate(() => location.hash), "#owner-harbor-grill-ar");
	await p.getByText("التعديل مفعّل", { exact: true }).waitFor();
	await p.getByText("تمت الموافقة", { exact: true }).waitFor();
	const after = latin(await p.locator("#countdown").innerText());
	assert.ok(after <= before && after > "59:00", `countdown kept: ${before} then ${after}`);
	await p.locator(".shell [data-act='lang']").click();
	await p.getByText("Changes are on", { exact: true }).waitFor();
	await p.getByRole("button", { name: "Leave" }).click();
	await p.getByRole("button", { name: "Access log" }).click();
	assert.equal(await p.locator("tbody tr").count(), 7, "one visit, not one per switch");
	await p.context().close();
});
await step("switch: from the mobile menu, both shells", async () => {
	for (const [hash, name] of [["stores", "TenSquads admin"], ["owner-harbor-grill", "Harbor Grill"]]) {
		const p = await open(hash, 390);
		await p.getByRole("button", { name: "Open navigation" }).click();
		await p.getByRole("dialog", { name }).locator("[data-act='lang']").click();
		assert.equal(await p.evaluate(() => `${document.documentElement.dir} ${document.getElementById("menu").open} ${document.activeElement.closest("#menu") ? document.activeElement.dataset.act : ""}`), "rtl true lang");
		await arabicOnly(p, "mobile menu");
		await settle(p);
		const box = await p.getByRole("dialog").boundingBox();
		assert.equal(Math.round(box.x + box.width), 390, "the menu is on the inline start, at the right");
		if (hash === "stores") await p.screenshot({ path: `${here}shots/menu-390-ar.png` });
		await p.context().close();
	}
});
await step("the action column: no scroll from 728 up, pinned and visible at 390, both languages", async () => {
	const bad = [];
	for (const lang of ["", "-ar"]) {
		for (const width of [390, 728, 900, 960, 1024, 1100, 1280, 1440]) {
			const p = await open("stores" + lang, width);
			for (let i = 0; i < 5; i++) {
				await p.locator("[data-lens]").nth(i).click();
				const r = await p.evaluate(() => {
					const scroll = document.querySelector("#table .ts-data-table__scroll");
					const box = scroll.getBoundingClientRect();
					const outside = () => [...scroll.querySelectorAll("tbody .is-action button")].filter((b) => { const x = b.getBoundingClientRect(); return x.left < box.left - 1 || x.right > box.right + 1; }).length;
					const atStart = outside();
					scroll.scrollLeft = document.documentElement.dir === "rtl" ? -9999 : 9999;
					const atEnd = outside();
					scroll.scrollLeft = 0;
					return { over: scroll.scrollWidth - scroll.clientWidth, atStart, atEnd };
				});
				if (r.atStart || r.atEnd) bad.push(`${lang || "-en"} ${width} view ${i}: action out of sight`);
				if (width >= 728 && r.over > 1) bad.push(`${lang || "-en"} ${width} view ${i}: table scrolls by ${r.over}`);
			}
			await p.locator("[data-lens]").first().click();
			const action = p.locator("tbody .is-action button").first();
			await action.focus();
			const iconOnly = await action.locator(".action-short").isVisible();
			assert.equal(await p.locator(".app-tip").isVisible(), iconOnly, `${width}: tooltip only with the icon`);
			assert.match(await action.getAttribute("aria-label"), lang ? /^استعرض كمالك: / : /^View as owner: /);
			await p.context().close();
		}
	}
	assert.deepEqual(bad, []);
});
await step("ar: no horizontal page scroll, every screen and lens, four widths; text 12px or more", async () => {
	const bad = [];
	for (const width of [1440, 1024, 728, 390]) {
		const p = await open("stores-ar", width);
		for (const screen of screens) {
			await p.evaluate((h) => (location.hash = h), screen + "-ar");
			await p.locator(screen.startsWith("owner-") ? ".viewbar" : "h1").first().waitFor();
			await settle(p);
			const found = await p.evaluate(layoutProblems);
			if (found.length) bad.push(`${width} ${screen}: ${found.join(", ")}`);
			if (screen === "stores") {
				for (let i = 4; i >= 0; i--) {
					await p.locator("[data-lens]").nth(i).click();
					const inLens = await p.evaluate(layoutProblems);
					if (inLens.length) bad.push(`${width} view ${i}: ${inLens.join(", ")}`);
				}
			}
		}
		await p.context().close();
	}
	assert.deepEqual(bad, []);
});
if (AxeBuilder) {
	for (const scheme of ["light", "dark"]) {
		await step(`ar: axe ${scheme}`, async () => {
			const found = [];
			const scan = async (p, name) => {
				await settle(p);
				const { violations } = await new AxeBuilder({ page: p }).analyze();
				for (const v of violations) found.push(`${name}: ${v.id} ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(", ")}`);
			};
			for (const [screen, width] of [["stores", 1440], ["stores", 728], ["access-log", 1440], ["store-harbor-grill", 1440], ["store-marrow-rye", 1440], ["owner-harbor-grill", 1440]]) {
				const p = await open(screen + "-ar", width, scheme);
				await scan(p, screen);
				if (screen === "stores") {
					for (let i = 1; i < 5; i++) {
						await p.locator("[data-lens]").nth(i).click();
						await scan(p, "view " + i);
					}
				}
				if (screen.startsWith("owner")) {
					await p.locator("[data-act='ask']").click();
					await scan(p, "dialog");
					await p.getByRole("textbox").fill("سبب");
					await p.keyboard.press("Enter");
					await scan(p, "changes on");
				}
				await p.context().close();
			}
			assert.deepEqual(found, []);
		});
	}
}
await step("ar: screenshots", async () => {
	for (const [hash, width, name, scheme] of [["stores-ar", 1440, "stores-1440-ar"], ["stores-ar", 1024, "stores-1024-ar"], ["stores-ar", 728, "stores-728-ar"], ["stores-ar", 390, "stores-390-ar"], ["stores-ar", 1440, "stores-1440-dark-ar", "dark"], ["store-harbor-grill-ar", 1440, "store-harbor-grill-1440-ar"], ["store-harbor-grill-ar", 390, "store-harbor-grill-390-ar"], ["owner-harbor-grill-ar", 390, "owner-390-ar"]]) {
		const p = await open(hash, width, scheme);
		await shot(p, name);
		await p.context().close();
	}
});

await step("no console errors", () => assert.deepEqual(consoleErrors, []));
await step("file under 450 KB", () => assert.ok(statSync(here + "index.html").size < 450 * 1024));
await browser.close();
for (const r of results) console.log(r.join("  "));
const failed = results.filter((r) => r[0] === "FAIL").length;
console.log(`${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
