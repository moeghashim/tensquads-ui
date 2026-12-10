import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sections from "./documentation-sections.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const componentsRoot = join(root, "packages/ui/src/react");
export const site = "https://tensquads-ui-preview.mohanadgh.workers.dev";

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
	templates.sort((left, right) => left.title.localeCompare(right.title));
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
