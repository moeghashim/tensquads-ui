// Reads the public props of every component page from TypeScript, for the page check of `build-llms.mjs`.
// A public prop is a prop that this library declares on an exported part. For the part with the name of the
// page, the state props that it gets from UI SDK are public too.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { API, SignatureKind, SymbolFlags, TypeFlags } from "typescript/unstable/sync";

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceRoot = "packages/ui/src/";
const stateProps = new Set([
	"value",
	"defaultValue",
	"onValueChange",
	"checked",
	"defaultChecked",
	"onCheckedChange",
	"open",
	"defaultOpen",
	"onOpenChange",
	"disabled",
]);

// macOS returns declaration paths in lower case.
const isOwn = (path) => path.toLowerCase().includes(sourceRoot);

/** Maps each exported name to the folder of `packages/ui/src/react` that declares it. */
function componentDirectories() {
	const directories = new Map();
	for (const entry of ["react/index.ts", "squadmates/index.ts"]) {
		const text = readFileSync(join(root, sourceRoot, entry), "utf8");
		for (const [, names, path] of text.matchAll(/^export \{([^}]*)\} from "([^"]+)";/gm)) {
			const directory = path.match(/(?:\.\.\/react|\.)\/(\w+)\//)?.[1] ?? "Squadmate";
			for (const name of names.split(",")) {
				const exported = name
					.trim()
					.split(/\s+as\s+/)
					.at(-1);
				if (exported) directories.set(exported, directory);
			}
		}
	}
	return directories;
}

/** Maps the name of each exported string union of the library to its values. */
function stringUnions({ checker, program }) {
	const unions = new Map();
	const files = program.getSourceFileNames().filter((path) => isOwn(path) && !/\.test\.tsx?$/.test(path));
	for (const path of files) {
		const module = checker.getSymbolAtLocation(program.getSourceFile(path));
		if (!module) continue;
		for (const exported of checker.getExportsOfModule(module)) {
			const symbol = exported.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
			if (!(symbol.flags & SymbolFlags.TypeAlias)) continue;
			const type = checker.getDeclaredTypeOfSymbol(symbol);
			const members = type.isUnionType?.() ? type.getTypes() : [];
			if (!members.length || !members.every((member) => member.flags & TypeFlags.StringLiteral)) continue;
			unions.set(
				exported.name,
				members.map((member) => member.value),
			);
		}
	}
	return unions;
}

/**
 * Returns `pages`, a map from a component folder to its parts, each with the names of its public props,
 * and `unions`, the values of each named string union.
 */
export function componentTypes() {
	const api = new API({ cwd: root });
	try {
		const project = api.updateSnapshot({ openProject: join(root, "tsconfig.json") }).getProjects()[0];
		const { checker, program } = project;
		const directories = componentDirectories();
		const pages = new Map();
		for (const entry of ["react/index.ts", "squadmates/index.ts"]) {
			const module = checker.getSymbolAtLocation(program.getSourceFile(join(root, sourceRoot, entry)));
			for (const exported of checker.getExportsOfModule(module)) {
				const { name } = exported;
				const directory = directories.get(name);
				if (!/^[A-Z][a-z]/.test(name) || !directory) continue;
				const symbol = exported.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
				if (!(symbol.flags & SymbolFlags.Value)) continue;
				const parts = pages.get(directory) ?? [];
				function addPart(name, type) {
					const signature = checker.getSignaturesOfType(type, SignatureKind.Call)[0];
					const parameter = signature?.getParameters()[0];
					if (!parameter) return;
					if (parts.some((part) => part.name === name)) return;
					const main = name === directory || name === `${directory}View`;
					const props = checker
						.getPropertiesOfType(checker.getTypeOfSymbol(parameter))
						.filter(
							(property) =>
								property.declarations?.some((declaration) => isOwn(declaration.path)) ||
								// UI SDK documents its own state props. Plain HTML attributes of the same name have no comment there.
								(main &&
									stateProps.has(property.name) &&
									property.declarations?.some((declaration) => declaration.path.includes("@ui-sdk")) &&
									checker.getDocumentationCommentOfSymbol(property) !== ""),
						)
						.map((property) => property.name);
					parts.push({ name, props });
				}
				const type = checker.getTypeOfSymbol(symbol);
				addPart(name, type);
				for (const member of checker.getPropertiesOfType(type)) {
					if (!/^[A-Z]/.test(member.name)) continue;
					const part = checker.getTypeOfSymbol(member);
					for (const variant of part.isUnionType?.() ? part.getTypes() : [part]) {
						addPart(`${name}.${member.name}`, variant);
					}
				}
				pages.set(directory, parts);
			}
		}
		return { pages, unions: stringUnions(project) };
	} finally {
		api.close();
	}
}
