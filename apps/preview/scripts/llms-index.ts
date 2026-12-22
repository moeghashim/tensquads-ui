import { readFileSync } from "node:fs";
import { documentationIndex, indexLink, site } from "../../../scripts/documentation-index.mjs";
import { catalogGroups } from "../src/catalog-groups";
import en from "../src/copy/en";
import { installExample } from "../src/install-commands";

/** The one start text. `/start.md`, `llms.txt` and the agent skill open with it. */
export function startText() {
	return readFileSync(new URL("./start.md", import.meta.url), "utf8")
		.trim()
		.replaceAll("<site>", site)
		.replaceAll("<install>", installExample);
}

/** The short index: the start text and one line for each component and template. */
export function llmsIndex() {
	const { sections } = documentationIndex();
	const { componentLeads, groups } = en.designSystem;
	const section = (title: string) => sections.find((entry) => entry.title === title)?.entries ?? [];
	const links = (entries: ReturnType<typeof section>) =>
		entries.map((entry) => `- [${entry.title}](${indexLink(entry, site, true)}): ${entry.description}`).join("\n");
	const components = Object.entries(catalogGroups).map(([group, names]) =>
		[
			`### ${groups[group as keyof typeof groups]}`,
			"",
			...names.map((name) => `- ${name}: ${componentLeads[name as keyof typeof componentLeads]}`),
		].join("\n"),
	);
	const templates = section("Templates").filter((entry) => entry.title !== "Templates index");
	const more = [
		...section("Start here").filter((entry) => entry.title !== "Home"),
		...section("Components").filter((entry) => entry.title === "Components index" || entry.title === "Icon"),
		...section("Foundations").filter((entry) => entry.title === "Foundations index"),
		...section("Guides").filter((entry) => !entry.route?.startsWith("/reference/screens/")),
		...section("Demos").filter((entry) => entry.title !== "Templates index"),
	];
	return `${[
		startText(),
		"## Components",
		`The page of a component is \`${site}/components/<Name>.md\`. Its props as data are in \`${site}/components.json\`.`,
		...components,
		"## Templates",
		links(templates),
		"## Reference",
		links(more),
	].join("\n\n")}\n`;
}
