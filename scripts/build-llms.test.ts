// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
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
const page = `# Thing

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
	const parts = [{ name: "Thing", props: ["value", "items"] }];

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

	it("reports a missing example, a fragment, a missing prop and a cut type", () => {
		expect(pageProblems("# Thing", [])).toEqual(["has no tsx example"]);
		expect(pageProblems("```tsx\n<Thing />\n```", [])).toEqual([
			"has a first tsx block that is not a complete example",
		]);
		expect(pageProblems(page, [{ name: "Thing", props: ["value", "onChange"] }])).toEqual([
			"does not list the prop Thing.onChange",
		]);
		expect(pageProblems(page.replace("`Item[]`", "`Pick<Item, ...>`"), parts)).toEqual([
			"cuts the type of items short",
		]);
		expect(pageProblems(page.replace("`Item[]`", "`(...args: string[]) => void`"), parts)).toEqual([]);
	});

	it("looks for the props of a part under the heading of that part first", () => {
		const compound = page.replace("## Props\n", "## Props\n\n### `Thing`\n");
		expect(pageProblems(compound, parts)).toEqual([]);
		expect(pageProblems(compound, [{ name: "ThingItem", props: ["value"] }])).toEqual([]);
		expect(pageProblems(compound, [{ name: "Thing", props: ["id"] }])).toEqual(["does not list the prop Thing.id"]);
	});

	it("reports a named string union with no values on the page", () => {
		const unions = new Map([["Tone", ["up", "down"]]]);
		const named = page.replace("`Item[]`", "`Tone`");
		expect(pageProblems(named, parts, unions)).toEqual(["gives no values for Tone, the type of items"]);
		expect(pageProblems(named.replace("`Tone`", '`"up" \\| "down"`'), parts, unions)).toEqual([]);
		expect(pageProblems(`${named}\n\`Tone\` is \`up\` or \`down\`.\n`, parts, unions)).toEqual([]);
	});

	it("compiles examples against the library source and returns the type errors", () => {
		expect(compileExamples([{ name: "Good", code: example }])).toBe("");
		expect(compileExamples([{ name: "Bad", code: example.replace('type="submit"', "nothing") }])).toContain("Bad.tsx");
	});

	it("takes the public props from the types of the library", () => {
		const { pages: props, unions } = componentTypes();
		expect(unions.get("ButtonVariant")).toContain("ghost");
		const part = (directory: string, name: string) => props.get(directory)?.find((entry) => entry.name === name)?.props;
		expect(part("ApprovalCard", "ApprovalCard")).toContain("onDecision");
		expect(part("Button", "Button")).toEqual(expect.arrayContaining(["variant", "size", "pill", "iconOnly"]));
		expect(part("Switch", "Switch")).toEqual(expect.arrayContaining(["checked", "onCheckedChange"]));
		for (const name of ["AgentRun", "ActivityFeed"]) {
			// These names come from React's DOM types only. The component gives them no meaning.
			for (const prop of ["defaultChecked", "defaultValue", "value"]) expect(part(name, name)).not.toContain(prop);
		}
		expect(part("Sidebar", "SidebarAgent")).toContain("featured");
	}, 60_000);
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
		const text = start.trim().replaceAll("<site>", site);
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

	it("compiles the screen of the start text", () => {
		const code = pageExample(readFileSync("apps/preview/scripts/start.md", "utf8"));
		expect(compileExamples([{ name: "start", code: code ?? "" }])).toBe("");
	});
});
