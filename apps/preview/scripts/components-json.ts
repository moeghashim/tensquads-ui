import { readFileSync } from "node:fs";
import { z } from "zod/v4";
import { documentationIndex, pageProps, site } from "../../../scripts/documentation-index.mjs";
import { getServerComponentSpecs } from "../../../packages/ui/src/openui/server/registry";
import { catalogGroups, componentDocumentName } from "../src/catalog-groups";
import en from "../src/copy/en";

/** The positional OpenUI call of each registered component. `?` marks an optional argument. */
function signatures() {
	return new Map(
		getServerComponentSpecs().map(({ name, props }) => {
			const schema = z.toJSONSchema(props, { io: "input" });
			const required = new Set(schema.required ?? []);
			const names = Object.keys(schema.properties ?? {});
			return [name, `${name}(${names.map((key) => (required.has(key) ? key : `${key}?`)).join(", ")})`];
		}),
	);
}

/** Every component as data. The props come from the tables of the component pages. */
export function componentsJson() {
	const pages = new Map(documentationIndex().components.map((entry) => [entry.name, entry.path]));
	const openui = signatures();
	const { componentLeads } = en.designSystem;
	const components = Object.values(catalogGroups)
		.flat()
		.map((name) => {
			const path = pages.get(name) ?? pages.get(componentDocumentName(name));
			if (!path) throw new Error(`No component page for ${name}`);
			const tables = pageProps(readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8"));
			const entry = name === "Squadmate" ? "@tensquads/ui/squadmates" : "@tensquads/ui/react";
			return {
				name,
				summary: componentLeads[name],
				import: `import { ${name} } from "${entry}";`,
				page: `${site}/components/${name}.md`,
				props: tables
					.filter((table) => table.kind === "props")
					.flatMap((table) => table.rows.map((row) => ({ part: table.name ?? name, ...row }))),
				types: tables
					.filter((table) => table.kind === "fields")
					.map((table) => ({ name: table.name, fields: table.rows.map(({ default: _, ...row }) => row) })),
				openui: openui.get(name) ?? null,
			};
		});
	return `${JSON.stringify({ package: "@tensquads/ui", components }, null, "\t")}\n`;
}
