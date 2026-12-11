// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RecordTableOpenUISpec } from "../packages/ui/src/react/RecordTable/RecordTable.openui.schema.js";
import { componentTableRowDescription, README_COMPONENT_DESCRIPTIONS } from "./build-llms.mjs";
import { documentationIndex } from "./documentation-index.mjs";

describe("README component table generator", () => {
	it("maps every README description override to a documented OpenUI component", () => {
		const byName = new Map(documentationIndex().components.map((entry) => [entry.name, entry]));
		for (const name of Object.keys(README_COMPONENT_DESCRIPTIONS)) {
			const entry = byName.get(name);
			expect(entry, `Missing documented component for override ${name}`).toBeDefined();
			expect(entry?.tagline, `Override ${name} should target a component with an OpenUI tagline`).toBeTruthy();
		}
	});

	it("keeps RecordTableOpenUISpec read-only for models while README describes the editable React grid", () => {
		expect(RecordTableOpenUISpec.description).toContain("read-only");

		const readme = readFileSync("README.md", "utf8");
		const row = readme
			.split(/\r?\n/)
			.find((line) => line.startsWith("| [RecordTable](packages/ui/src/react/RecordTable/RecordTable.md) |"));
		expect(row).toBeDefined();
		expect(row).toContain("editable");
		expect(row).toContain("read-only in OpenUI");
	});

	it("falls back to OpenUI tagline or component summary when no override is configured", () => {
		expect(
			componentTableRowDescription({
				name: "UnlistedComponent",
				tagline: "OpenUI tagline.",
				summary: "Import Foo. UnlistedComponent renders a demo.",
			}),
		).toBe("OpenUI tagline.");
		expect(
			componentTableRowDescription({
				name: "UnlistedComponent",
				summary: "Import Foo. UnlistedComponent renders a demo.",
			}),
		).toBe("UnlistedComponent renders a demo.");
	});
});
