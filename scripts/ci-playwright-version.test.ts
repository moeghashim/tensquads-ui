import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const rootDir = resolve(import.meta.dirname, "..");

describe("CI Playwright container version", () => {
	it("matches the pinned @playwright/test version in package.json", () => {
		const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8")) as {
			devDependencies?: Record<string, string>;
		};
		const playwrightVersion = pkg.devDependencies?.["@playwright/test"];
		expect(playwrightVersion).toBeDefined();

		const ciYaml = readFileSync(resolve(rootDir, ".github/workflows/ci.yml"), "utf8");
		const matches = [...ciYaml.matchAll(/mcr\.microsoft\.com\/playwright:v([^\s"'-]+)-noble/g)];
		expect(matches.length).toBeGreaterThan(0);

		for (const match of matches) {
			expect(match[1]).toBe(playwrightVersion);
		}
	});
});
