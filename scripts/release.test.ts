// @vitest-environment node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startText } from "../apps/preview/scripts/llms-index";
import { releaseAddress, releaseTag } from "../packages/ui/src/cli/release-address.mjs";

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
const address = `https://github.com/moeghashim/tensquads-ui/releases/download/v${version}/tensquads-ui.tgz`;
const tag = releaseTag(version);
// Every file that a person or an agent reads to install the package.
const files = execFileSync(
	"git",
	[
		"ls-files",
		"README.md",
		"DESIGN.md",
		"llms.txt",
		".agents/skills/tensquads-ui",
		"apps/preview/src",
		"apps/preview/scripts",
		"packages/ui/src",
		"templates",
	],
	{ encoding: "utf8" },
)
	.split("\n")
	.filter((file) => /\.(md|txt|tsx?|mjs)$/.test(file) && !/\.test\./.test(file));

describe("release address", () => {
	it("matches D79 in the release URL and generated start command", () => {
		expect(version).toMatch(/^\d+\.\d+\.\d+$/);
		expect(tag).toBe(`v${version}`);
		expect(releaseAddress(version)).toBe(address);
		expect(startText().split("\n")).toContain(`npm install ${address}`);
	});

	it("is the only install address in every text", () => {
		const wrong: string[] = [];
		for (const file of files) {
			const text = readFileSync(file, "utf8");
			for (const [found] of text.matchAll(/https:\/\/[^\s"'`)]*\/releases\/download\/[^\s"'`)]*/g)) {
				const url = found.replace(/[.,]$/, "");
				// release-address.mjs holds the pattern, not an address.
				if (url !== address && !url.includes("${")) wrong.push(`${file}: ${url}`);
			}
			for (const [command, found] of text.matchAll(/\bgh release \w+ (v\d[\w.]*)/g)) {
				if (found !== tag) wrong.push(`${file}: ${command}`);
			}
			// The Git address is the second way, and only the README gives it.
			if (file !== "README.md" && /github:moeghashim|git\+https:\/\/github\.com\/moeghashim/.test(text)) {
				wrong.push(`${file}: Git address`);
			}
		}
		expect(wrong).toEqual([]);
		for (const file of ["README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/SKILL.md"]) {
			expect(readFileSync(file, "utf8"), file).toContain(address);
		}
	});
});
