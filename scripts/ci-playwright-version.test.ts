import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const rootDir = resolve(import.meta.dirname, "..");

/**
 * Extracts `jobs.e2e.container.image` (or `jobs.e2e.container` string form) from a
 * GitHub Actions workflow YAML without external dependencies, ignoring comments.
 */
function extractE2eContainerImage(yamlText: string): string | undefined {
	const stack: Array<{ indent: number; key: string }> = [];

	for (const rawLine of yamlText.split(/\r?\n/)) {
		const trimmed = rawLine.trim();
		if (trimmed === "" || trimmed.startsWith("#")) continue;

		const indent = rawLine.length - rawLine.trimStart().length;
		const withoutComment = rawLine.replace(/\s+#.*$/, "");
		const match = /^\s*([A-Za-z0-9_-]+)\s*:(.*)$/.exec(withoutComment);
		if (!match) continue;

		while (stack.length > 0 && (stack[stack.length - 1]?.indent ?? -1) >= indent) {
			stack.pop();
		}

		const key = match[1] ?? "";
		const value = (match[2] ?? "").trim().replace(/^["']|["']$/g, "");
		const path = [...stack.map((entry) => entry.key), key].join(".");

		if ((path === "jobs.e2e.container.image" || path === "jobs.e2e.container") && value !== "") {
			return value;
		}

		stack.push({ indent, key });
	}

	return undefined;
}

describe("CI Playwright container version", () => {
	it("ignores comments and non-e2e jobs when locating jobs.e2e.container.image", () => {
		expect(
			extractE2eContainerImage(`
jobs:
  check:
    container:
      image: mcr.microsoft.com/playwright:v1.64.1-noble
  e2e:
    # container:
    #   image: mcr.microsoft.com/playwright:v1.64.1-noble
    runs-on: ubuntu-24.04
`),
		).toBeUndefined();

		expect(
			extractE2eContainerImage(`
jobs:
  e2e:
    container: mcr.microsoft.com/playwright:v1.64.1-noble
`),
		).toBe("mcr.microsoft.com/playwright:v1.64.1-noble");
	});

	it("matches the pinned @playwright/test version in package.json", () => {
		const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8")) as {
			devDependencies?: Record<string, string>;
		};
		const playwrightVersion = pkg.devDependencies?.["@playwright/test"];
		expect(playwrightVersion).toMatch(/^\d+\.\d+\.\d+$/);

		const ciYaml = readFileSync(resolve(rootDir, ".github/workflows/ci.yml"), "utf8");
		expect(extractE2eContainerImage(ciYaml)).toBe(
			`\${{ inputs.e2e_runner != 'native' && fromJSON('{"image":"mcr.microsoft.com/playwright:v${playwrightVersion}-noble","options":"--ipc=host"}') || '' }}`,
		);
	});
});
