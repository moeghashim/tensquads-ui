import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");
const HELPER = "e2e/helpers/axe.ts";

/** Every source file under `e2e/` that names the axe package. */
function filesNamingAxe(): string[] {
	return readdirSync(join(root, "e2e"), { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && /\.[cm]?[jt]sx?$/.test(entry.name))
		.map((entry) => join(entry.parentPath, entry.name))
		.filter((path) => /["'`]@axe-core\/playwright\b/.test(readFileSync(path, "utf8")))
		.map((path) => relative(root, path).split(sep).join("/"));
}

describe("axe scans in e2e", () => {
	it(`import @axe-core/playwright only in ${HELPER}`, () => {
		expect(filesNamingAxe()).toEqual([HELPER]);
	});
});
