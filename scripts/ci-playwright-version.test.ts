import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { expect, it } from "vitest";

it("uses the exact @playwright/test pin for the Chromium installer and the test runner", () => {
	const require = createRequire(resolve(import.meta.dirname, "../package.json"));
	const pkg = require("./package.json");
	const pin = pkg.devDependencies["@playwright/test"];
	expect(pin).toMatch(/^\d+\.\d+\.\d+$/);

	// CI installs browsers and runs tests with this same workspace CLI.
	const installed = require("@playwright/test/package.json");
	expect(installed.version).toBe(pin);
	const cli = execFileSync("pnpm", ["exec", "playwright", "--version"], { encoding: "utf8" });
	expect(cli.trim()).toBe(`Version ${pin}`);
});
