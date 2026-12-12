import { expect, test } from "vitest";
import { catalogGroups } from "./catalog-groups";
import { getSiteSearchPages } from "./components/site-shell-data";
import { pagePhrases, taskIndex, taskText } from "./task-index";
import { closestGroups, normalize, rankedComponents, score } from "./task-search";
import { templateNames } from "./template-catalog";

test("every catalog page has reviewed tasks in both languages", () => {
	for (const name of Object.values(catalogGroups).flat())
		expect(taskIndex.some((t) => t.kind === "component" && t.name === name)).toBe(true);
	for (const name of templateNames) expect(taskIndex.some((t) => t.kind === "template" && t.name === name)).toBe(true);
	for (const task of taskIndex) {
		for (const language of ["en", "ar"] as const) {
			const phrases = task.phrases[language];
			expect(new Set(phrases.map(normalize).filter(Boolean)).size).toBeGreaterThanOrEqual(2);
			if (task.kind === "component") for (const phrase of phrases) expect(taskText(task.route)).toContain(phrase);
		}
	}
});
test("names outrank phrases, which outrank descriptions", () => {
	const record = taskIndex.find((t) => t.name === "RecordTable");
	expect(score("edit prices", "Edit prices")).toBeGreaterThan(score("edit prices", "RecordTable", record));
	expect(score("edit prices", "RecordTable", record)).toBeGreaterThan(
		score("edit prices", "Other", undefined, ["edit prices"]),
	);
	expect(rankedComponents("bUtToN")[0]?.name).toBe("Button");
});
test("price tasks work across languages, case, marks and alef variants", () => {
	for (const term of [" EDIT prices ", "تعديل الأسعار", "تَعْدِيل الآسْعَار", "تعديل الإسعار", "تعديل الاسعار"]) {
		const matches = rankedComponents(term).map((item) => item.name);
		expect(matches[0]).toBe("RecordTable");
		expect(matches).toEqual(expect.arrayContaining(["DataTable", "CurrencyInput", "InlineEdit"]));
	}
});
test("registered descriptions find components", () => {
	expect(rankedComponents("currency headers").map((item) => item.name)).toContain("RecordTable");
});
test("misspellings suggest related groups in a stable order", () => {
	expect(closestGroups("recorrdtable")[0]).toBe("data");
	expect(closestGroups("تعديل الاسعاار")).toContain("data");
	const groups = closestGroups("zzz");
	expect(groups).toHaveLength(3);
	expect(new Set(groups).size).toBe(3);
	for (const group of groups) expect(Object.hasOwn(catalogGroups, group)).toBe(true);
	expect(closestGroups("zzz")).toEqual(groups);
});

test("a task phrase outranks a description from an earlier category", () => {
	const names = rankedComponents("show").map((item) => item.name);
	expect(names).toContain("Field");
	expect(names.indexOf("CopyField")).toBeGreaterThan(names.indexOf("Field"));
});

test("the exact Chat component name outranks the Chat demo page", () => {
	const chat = taskIndex.find((task) => task.kind === "component" && task.name === "Chat");
	for (const locale of ["en", "ar"] as const) {
		const page = getSiteSearchPages(locale).find(({ id }) => id === "chat")!;
		const pageRank = score("Chat", page.label, {
			kind: "page",
			name: page.id,
			route: page.path,
			phrases: pagePhrases.chat,
		});
		expect(score("Chat", "Chat", chat)).toBeGreaterThan(pageRank);
	}
});
