import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type AgentPromptTarget, agentPrompt } from "./agent-prompt";
import { installExample } from "./install-commands";
import { templateNames } from "./template-catalog";

const targets: [AgentPromptTarget, string][] = [
	[{ kind: "app" }, "npx tensquads-ui add owner-home"],
	[{ kind: "component", name: "OwnerMessageView", page: "OwnerMessage" }, "npx tensquads-ui docs OwnerMessage"],
	[{ kind: "template", name: "list-detail", title: "List and detail" }, "npx tensquads-ui add list-detail"],
];

describe("agent prompt", () => {
	it.each(targets)("gives the start page, the commands and a check for %o", (target, command) => {
		for (const locale of ["en", "ar"] as const) {
			const prompt = agentPrompt(target, locale);
			expect(prompt).toContain("https://tensquads-ui-preview.moe-678.workers.dev/start.md");
			expect(prompt.split("\n").filter((line) => line.startsWith("npm install "))).toEqual([installExample]);
			expect(prompt.split("\n")).toContain(command);
			expect(prompt).toContain("npm run build");
			expect(prompt).not.toContain("·");
			expect(prompt.length).toBeLessThan(800);
		}
	});

	it("asks for the app shell only for an app with more than one page", () => {
		const prompt = agentPrompt({ kind: "app" }, "en");
		expect(prompt.split("\n")).not.toContain("npx tensquads-ui add app-shell");
		expect(prompt).toContain("only if my app has more than one page: npx tensquads-ui add app-shell.");
	});

	it("names only templates that the package holds", () => {
		for (const name of templateNames)
			expect(existsSync(new URL(`../../../templates/${name}`, import.meta.url))).toBe(true);
	});
});
