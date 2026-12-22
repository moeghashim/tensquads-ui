import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { FIRST_TEMPLATE } from "../packages/ui/src/cli/tensquads-ui.mjs";
import sections from "./documentation-sections.json" with { type: "json" };

export { galleryOrigin as site } from "./gallery-origin.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const componentsRoot = join(root, "packages/ui/src/react");

const cells = (line) =>
	line
		.replace(/^\|/, "")
		.replace(/\|\s*$/, "")
		.split(/(?<!\\)\|/)
		.map((cell) => cell.trim().replaceAll("\\|", "|"));
const unquote = (value) => value.replace(/^`([^`]*)`$/, "$1");

/** The first `tsx` block of a component page. It is the complete example. */
export function pageExample(markdown) {
	return markdown.match(/^```tsx\n([\s\S]*?)\n```$/m)?.[1];
}

/**
 * The tables under `## Props`. A `| Prop | Type | Required | Default | Meaning |` table is a part.
 * A `| Field | Type | Required | Meaning |` table is an object type. The `###` heading names it.
 */
export function pageProps(markdown) {
	const section = markdown.split(/^## /m).find((part) => part.startsWith("Props\n"));
	const tables = [];
	let heading;
	let table;
	for (const line of section?.split("\n") ?? []) {
		if (line.startsWith("### ")) {
			heading = line.slice(4).replaceAll("`", "").trim();
			table = undefined;
		} else if (!line.startsWith("|")) table = undefined;
		else if (!table) {
			const columns = cells(line).map((cell) => cell.toLowerCase());
			const kind = columns[0] === "prop" ? "props" : columns[0] === "field" ? "fields" : undefined;
			table = { name: heading, kind, columns, rows: [] };
			if (kind && columns.includes("type") && columns.includes("required")) tables.push(table);
		} else if (!/^\|[\s|:-]+$/.test(line)) {
			const values = cells(line);
			const value = (column) => values[table.columns.indexOf(column)] ?? "";
			table.rows.push({
				name: unquote(values[0]),
				type: unquote(value("type")),
				required: value("required").toLowerCase() === "yes",
				default: unquote(value("default")),
				meaning: value("meaning"),
			});
		}
	}
	return tables.flatMap(({ name, kind, rows }) => {
		const owners = kind === "props" && name ? name.split(/,\s*(?:and )?| and /) : [name];
		return owners.map((owner) => ({ name: owner, kind, rows }));
	});
}

export function documentationIndex() {
	const entries = [];
	for (const directory of readdirSync(componentsRoot, { withFileTypes: true }).filter((entry) =>
		entry.isDirectory(),
	)) {
		const name = directory.name;
		const componentDirectory = join(componentsRoot, name);
		const files = readdirSync(componentDirectory);
		if (files.includes(`${name}.openui.ts`) && !files.includes(`${name}.md`)) {
			throw new Error(`Registered component ${name} has no ${name}.md`);
		}
		if (files.includes(`${name}.md`)) {
			const markdown = readFileSync(join(componentDirectory, `${name}.md`), "utf8");
			const summary = markdown
				.split(/\r?\n/)
				.find((line) => line.trim() && !line.startsWith("#"))
				?.trim();
			const openui = files.includes(`${name}.openui.schema.ts`)
				? readFileSync(join(componentDirectory, `${name}.openui.schema.ts`), "utf8")
				: files.includes(`${name}.openui.ts`)
					? readFileSync(join(componentDirectory, `${name}.openui.ts`), "utf8")
					: "";
			const tagline = openui.match(/\n\tdescription:\s*"((?:[^"\\]|\\.)+)"/)?.[1];
			const title = markdown.match(/^# (\w+)\s*$/m)?.[1] ?? name;
			entries.push({
				name: title,
				tagline,
				summary: summary || "Component documentation.",
				route: `/components/${title}`,
				path: `packages/ui/src/react/${name}/${name}.md`,
			});
		}
	}
	entries.sort((left, right) => left.name.localeCompare(right.name));
	const components = entries.map(({ name, summary, path, route }) => ({
		title: name,
		description: summary,
		repoPath: path,
		route,
	}));
	const iconPath = "packages/ui/src/icons/Icon.md";
	components.push({
		title: "Icon",
		description:
			readFileSync(join(root, iconPath), "utf8")
				.split(/\r?\n/)
				.find((line) => line.trim() && !line.startsWith("#"))
				?.trim() || "Icon reference.",
		repoPath: iconPath,
		route: null,
	});
	components.sort((left, right) => left.title.localeCompare(right.title));
	const templates = [];
	for (const directory of readdirSync(join(root, "templates"), { withFileTypes: true })) {
		if (!directory.isDirectory()) continue;
		const path = `templates/${directory.name}/README.md`;
		const [heading, , description] = readFileSync(join(root, path), "utf8").split(/\r?\n/);
		const route =
			directory.name === "workflow-builder"
				? "/nodes"
				: directory.name === "workflows"
					? "/workflows"
					: `/templates/${directory.name}`;
		templates.push({ title: heading.slice(2), description, repoPath: path, route });
	}
	const rank = ({ repoPath }) => (repoPath === `templates/${FIRST_TEMPLATE}/README.md` ? 0 : 1);
	templates.sort((left, right) => rank(left) - rank(right) || left.title.localeCompare(right.title));
	const canvas = JSON.parse(readFileSync(join(root, "design/screens/canvas.json"), "utf8"));
	const screens = canvas.order
		.filter((file) => file !== "Home.dc.html")
		.map((file) => ({
			title: canvas.boards[file].title,
			description: "Product screen reference",
			repoPath: null,
			route: `/reference/screens/${file
				.replace(".dc.html", "")
				.replace(/([a-z])([A-Z])/g, "$1-$2")
				.toLowerCase()}`,
		}));
	return {
		components: entries,
		sections: sections.map((section) => ({
			...section,
			entries: [
				...section.entries,
				...(section.title === "Components"
					? components
					: section.title === "Templates"
						? templates
						: section.title === "Guides"
							? screens
							: []),
			],
		})),
	};
}

export function indexLink(entry, origin, live = false) {
	return entry.route
		? `${origin}${entry.route === "/" ? "/index" : entry.route}.md`
		: live
			? `https://github.com/moeghashim/tensquads-ui/blob/main/${entry.repoPath}`
			: entry.repoPath;
}
