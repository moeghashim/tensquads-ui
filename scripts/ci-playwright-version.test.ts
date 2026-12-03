import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "js-yaml";
import { describe, expect, it } from "vitest";

const rootDir = resolve(import.meta.dirname, "..");

describe("CI Playwright container version", () => {
	it("matches the pinned @playwright/test version in package.json", () => {
		const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8")) as {
			devDependencies?: Record<string, string>;
		};
		const playwrightVersion = pkg.devDependencies?.["@playwright/test"];
		expect(playwrightVersion).toMatch(/^\d+\.\d+\.\d+$/);

		const ciYaml = readFileSync(resolve(rootDir, ".github/workflows/ci.yml"), "utf8");
		const workflow = load(ciYaml) as {
			jobs?: { e2e?: { container?: { image?: string } } };
		};
		expect(workflow.jobs?.e2e?.container?.image).toBe(
			`mcr.microsoft.com/playwright:v${playwrightVersion}-noble`,
		);
	});
});
