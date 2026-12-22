// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { releaseAddress } from "../packages/ui/src/cli/release-address.mjs";
import {
	compileExamples,
	componentTableRowDescription,
	pageProblems,
	README_COMPONENT_DESCRIPTIONS,
} from "./build-llms.mjs";
import { componentTypes } from "./build-llms.props.mjs";
import { documentationIndex, pageExample, pageProps } from "./documentation-index.mjs";

const example = `import { Button } from "@tensquads/ui/react";

export function Save() {
	return <Button type="submit">Save</Button>;
}`;
const page = `# Button

A thing.

\`\`\`tsx
${example}
\`\`\`

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| \`value\` | \`"a" \\| "b"\` | Yes | | The choice. |
| \`items\` | \`Item[]\` | No | \`[]\` | The list. |

### \`Item\`

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| \`id\` | \`string\` | Yes | Stable key. |
`;

describe("component page check", () => {
	const parts = [{ name: "Button", props: ["value", "items"] }];
	// Each of these starts the compiler once, so run them when the file loads and not inside one test.
	const { pages: props, unions: libraryUnions } = componentTypes();
	const errors = compileExamples([
		{ name: "Good", code: example },
		{ name: "Bad", code: example.replace('type="submit"', "nothing") },
	]);

	it("reads the example, the prop rows and the object fields of a page", () => {
		expect(pageExample(page)).toBe(example);
		expect(pageProps(page)).toEqual([
			{
				name: undefined,
				kind: "props",
				rows: [
					{ name: "value", type: '"a" | "b"', required: true, default: "", meaning: "The choice." },
					{ name: "items", type: "Item[]", required: false, default: "[]", meaning: "The list." },
				],
			},
			{
				name: "Item",
				kind: "fields",
				rows: [{ name: "id", type: "string", required: true, default: "", meaning: "Stable key." }],
			},
		]);
		expect(pageProblems(page, parts)).toEqual([]);
	});

	it("rejects a working Button example on the ApprovalCard page, even with an unused import", () => {
		const unrelated = page.replace("# Button", "# ApprovalCard");
		const problem = ["has a first tsx block that does not import and render the documented component"];
		expect(pageProblems(unrelated, [])).toEqual(problem);
		expect(pageProblems(unrelated.replace("{ Button }", "{ ApprovalCard, Button }"), [])).toEqual(problem);
	});

	it("requires the map example to include its Canvas", () => {
		const map = page.replace('<Button type="submit">Save</Button>', "<MiniMap />").replaceAll("Button", "MiniMap");
		expect(pageProblems(map, [])).toEqual([
			"has a first tsx block that does not import and render the documented component",
		]);
	});

	it("rejects a prop with an empty type", () => {
		expect(pageProblems(page.replace("`Item[]`", ""), parts)).toEqual(["gives no type for items"]);
	});

	it("rejects an object field with an empty type", () => {
		expect(pageProblems(page.replace("`string`", ""), parts)).toEqual(["gives no type for id"]);
	});

	it("reports a missing example, a fragment, a missing prop and a cut type", () => {
		expect(pageProblems("# Button", [])).toEqual(["has no tsx example"]);
		expect(pageProblems("```tsx\n<Button />\n```", [])).toEqual([
			"has a first tsx block that is not a complete example",
		]);
		expect(pageProblems(page, [{ name: "Button", props: ["value", "onChange"] }])).toEqual([
			"does not list the prop Button.onChange",
		]);
		expect(pageProblems(page.replace("`Item[]`", "`Pick<Item, ...>`"), parts)).toEqual([
			"cuts the type of items short",
		]);
		expect(pageProblems(page.replace("`Item[]`", "`(...args: string[]) => void`"), parts)).toEqual([]);
	});

	it("requires each part to own its prop rows", () => {
		const compound = page.replace("## Props\n", "## Props\n\n### `Button`\n");
		expect(pageProblems(compound, parts)).toEqual([]);
		const both = [...parts, { name: "ButtonItem", props: ["value"] }];
		for (const rootOnly of [page, compound]) {
			expect(pageProblems(rootOnly, both)).toEqual(["does not list the prop ButtonItem.value"]);
		}
		const itemOnly = compound.replace("### `Button`", "### `ButtonItem`");
		expect(pageProblems(itemOnly, both)).toEqual([
			"does not list the prop Button.value",
			"does not list the prop Button.items",
		]);
		expect(pageProblems(compound.replace("### `Button`", "### `Button` and `ButtonItem`"), both)).toEqual([]);
		expect(pageProblems(compound, [{ name: "Button", props: ["id"] }])).toEqual(["does not list the prop Button.id"]);
	});

	it("reports a named string union with no values on the page", () => {
		const unions = new Map([["Tone", ["up", "down"]]]);
		const named = page.replace("`Item[]`", "`Tone`");
		expect(pageProblems(named, parts, unions)).toEqual(["gives no values for Tone, the type of items"]);
		expect(pageProblems(named.replace("`Tone`", '`"up" \\| "down"`'), parts, unions)).toEqual([]);
		expect(pageProblems(`${named}\n\`Tone\` is \`up\` or \`down\`.\n`, parts, unions)).toEqual([]);
	});

	it("compiles examples against the library source and returns the type errors", () => {
		expect(errors).toContain("Bad.tsx");
		expect(errors).not.toContain("Good.tsx");
	});

	it("takes the public props from the types of the library", () => {
		expect(libraryUnions.get("ButtonVariant")).toContain("ghost");
		const part = (directory: string, name: string) => props.get(directory)?.find((entry) => entry.name === name)?.props;
		expect(part("ApprovalCard", "ApprovalCard")).toContain("onDecision");
		expect(part("Button", "Button")).toEqual(expect.arrayContaining(["variant", "size", "pill", "iconOnly"]));
		expect(part("Switch", "Switch")).toEqual(expect.arrayContaining(["checked", "onCheckedChange"]));
		for (const name of ["AgentRun", "ActivityFeed"]) {
			// These names come from React's DOM types only. The component gives them no meaning.
			for (const prop of ["defaultChecked", "defaultValue", "value"]) expect(part(name, name)).not.toContain(prop);
		}
		expect(part("RecordTable", "RecordTable.Footer")).toContain("children");
		expect(part("RecordTable", "RecordTable.FilterBar")).toContain("filters");
		expect(part("RecordTable", "RecordTable.ColumnsButton")).toContain("hiddenColumns");
		expect(part("Sidebar", "SidebarAgent")).toContain("featured");
	});
});

describe("README component table generator", () => {
	it("maps every README description override to a documented OpenUI component", () => {
		const byName = new Map(documentationIndex().components.map((entry) => [entry.name, entry]));
		for (const name of Object.keys(README_COMPONENT_DESCRIPTIONS)) {
			const entry = byName.get(name);
			expect(entry, `Missing documented component for override ${name}`).toBeDefined();
			expect(entry?.tagline, `Override ${name} should target a component with an OpenUI tagline`).toBeTruthy();
		}
	});

	it("describes the editable React grid and read-only OpenUI subset in the README row", () => {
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

describe("short start", () => {
	it("keeps the start text at 5 KB or less and opens llms.txt and the skill with it", () => {
		const start = readFileSync("apps/preview/scripts/start.md", "utf8");
		const site = "https://tensquads-ui-preview.moe-678.workers.dev";
		const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
		const text = start
			.trim()
			.replaceAll("<site>", site)
			.replaceAll("<install>", `npm install ${releaseAddress(version)}`);
		expect(Buffer.byteLength(text)).toBeLessThanOrEqual(5 * 1024);
		const index = readFileSync("llms.txt", "utf8");
		expect(index.startsWith(text)).toBe(true);
		expect(Buffer.byteLength(index)).toBeLessThanOrEqual(20 * 1024);
		expect(readFileSync(".agents/skills/tensquads-ui/SKILL.md", "utf8")).toContain(text);
	});

	it("gives each catalog component one line in llms.txt", () => {
		const index = readFileSync("llms.txt", "utf8");
		const components = index.split("\n## Components\n")[1]?.split("\n## Templates\n")[0]?.split("\n") ?? [];
		for (const { name } of documentationIndex().components) {
			expect(
				components.filter((line) => line.startsWith(`- ${name}: `)),
				name,
			).toHaveLength(1);
		}
	});
});
