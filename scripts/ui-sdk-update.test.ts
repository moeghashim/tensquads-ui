import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
	compare,
	README_UI_SDK_INSTALL_PATTERN,
	README_UI_SDK_PROSE_PATTERN,
	selectTargetVersion,
	updateReadmeUiSdkVersion,
} from "./ui-sdk-update.mjs";

describe("UI SDK update fixtures", () => {
	it("selects beta until a stable 1.0 release is latest", () => {
		expect(selectTargetVersion({ latest: "0.1.0-beta.6", beta: "0.1.0-beta.7" })).toBe("0.1.0-beta.7");
		expect(selectTargetVersion({ latest: "1.0.0", beta: "1.1.0-beta.1" })).toBe("1.0.0");
		expect(compare("0.1.0-beta.8", "0.1.0-beta.7")).toBeGreaterThan(0);
	});

	it("writes the recorded release notes and entry changes without network access", () => {
		const root = process.cwd();
		const result = execFileSync(
			"node",
			["scripts/ui-sdk-update.mjs", "--fixtures", "scripts/fixtures/ui-sdk-update-beta8.json", "--dry-run"],
			{ cwd: root, encoding: "utf8" },
		);
		const report = JSON.parse(result);
		expect(report.version).toBe("0.1.0-beta.8");
		expect(report.body).toContain("Core fixture notes.");
		expect(report.body).toContain("Added: @ui-sdk/react/dialog");
		expect(report.body).toContain("Removed: @ui-sdk/react/menu");
	});

	it("rewrites both README @ui-sdk/react pin lines when bumping the version", () => {
		const excerpt = [
			"## Agent-ready screens",
			"",
			"Install `@ui-sdk/react` as a direct dependency at the exact version `@tensquads/ui` pins (`0.1.0-beta.16`):",
			"",
			"```sh",
			"pnpm add -E @ui-sdk/react@0.1.0-beta.16",
			"```",
			"",
			"After upgrading `@tensquads/ui`, read `dependencies[\"@ui-sdk/react\"]`.",
		].join("\n");

		const expected = [
			"## Agent-ready screens",
			"",
			"Install `@ui-sdk/react` as a direct dependency at the exact version `@tensquads/ui` pins (`0.1.0-beta.18`):",
			"",
			"```sh",
			"pnpm add -E @ui-sdk/react@0.1.0-beta.18",
			"```",
			"",
			"After upgrading `@tensquads/ui`, read `dependencies[\"@ui-sdk/react\"]`.",
		].join("\n");

		expect(updateReadmeUiSdkVersion(excerpt, "0.1.0-beta.18")).toBe(expected);
	});

	it("keeps README @ui-sdk/react pin lines in sync with package.json", () => {
		const root = process.cwd();
		const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
			dependencies: Record<string, string>;
		};
		const expectedVersion = pkg.dependencies["@ui-sdk/react"];
		const readme = readFileSync(join(root, "README.md"), "utf8");

		const proseMatch = readme.match(README_UI_SDK_PROSE_PATTERN);
		const installMatch = readme.match(README_UI_SDK_INSTALL_PATTERN);

		expect(proseMatch?.[2]).toBe(expectedVersion);
		expect(installMatch?.[2]).toBe(expectedVersion);
	});
});
