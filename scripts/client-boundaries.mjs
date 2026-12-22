// A "use client" directive matters only to a bundler for server components, which resolves the package with the
// "react-server" condition. Any other bundler warns about each one. This step moves the directives out of the built
// modules into `dist/react-server`, which only that condition reaches:
// - each client module gets a stub there that has the directive and re-exports the one real module;
// - each module on the way to a client module gets a copy there that points at the stubs;
// - everything else stays one file for both.
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { hasUseClientDirective, parseModule } from "./check-use-client.mjs";

export const SERVER_DIR = "react-server";

function specifier(from, to) {
	const path = relative(dirname(from), to).split("\\").join("/");
	return path.startsWith(".") ? path : `./${path}`;
}

function exportedNames(program, file) {
	return program.body.flatMap((statement) => {
		if (statement.type === "ExportDefaultDeclaration") return ["default"];
		if (statement.type === "ExportAllDeclaration") {
			throw new Error(`${file}: a client module cannot use "export *". Name each export.`);
		}
		if (statement.type !== "ExportNamedDeclaration") return [];
		const { declaration, specifiers } = statement;
		if (!declaration) return specifiers.map(({ exported }) => exported.name ?? exported.value);
		if (declaration.id) return [declaration.id.name];
		return declaration.declarations.map(({ id }) => {
			if (id.type !== "Identifier") throw new Error(`${file}: export client values by name.`);
			return id.name;
		});
	});
}

export async function addClientBoundaries(distDir) {
	const dist = resolve(distDir);
	const files = (await readdir(dist, { recursive: true }))
		.filter((name) => name.endsWith(".js"))
		.map((name) => join(dist, name));
	const modules = new Map();
	for (const file of files) {
		const source = await readFile(file, "utf8");
		const program = parseModule(source);
		const imports = program.body
			.filter((statement) => statement.source?.value.startsWith("."))
			.map(({ source: { value, range } }) => ({ target: resolve(dirname(file), value), range }));
		modules.set(file, { source, program, imports, client: hasUseClientDirective(source) });
	}

	const onTheWay = new Set();
	let grew = true;
	while (grew) {
		grew = false;
		for (const [file, module] of modules) {
			if (module.client || onTheWay.has(file)) continue;
			if (module.imports.some(({ target }) => modules.get(target)?.client || onTheWay.has(target))) {
				onTheWay.add(file);
				grew = true;
			}
		}
	}

	const serverFile = (file) => join(dist, SERVER_DIR, relative(dist, file));
	const inServerGraph = (file) => modules.get(file)?.client || onTheWay.has(file);
	const write = async (file, content) => {
		await mkdir(dirname(file), { recursive: true });
		await writeFile(file, content);
	};

	for (const [file, module] of modules) {
		if (module.client) {
			const stub = serverFile(file);
			const names = exportedNames(module.program, file);
			const from = JSON.stringify(specifier(stub, file));
			const statement = names.length ? `export { ${names.join(", ")} } from ${from};` : `import ${from};`;
			await write(stub, `"use client";\n${statement}\n`);
		} else if (onTheWay.has(file)) {
			if (module.source.includes("import.meta")) {
				throw new Error(`${file}: a module that leads to client modules cannot use import.meta.`);
			}
			const copy = serverFile(file);
			let content = module.source;
			// From the end, so that the earlier ranges stay true.
			for (const { target, range } of [...module.imports].reverse()) {
				const to = inServerGraph(target) ? serverFile(target) : target;
				if (!existsSync(to) && !modules.has(target)) throw new Error(`${file}: cannot find ${target}.`);
				content = content.slice(0, range[0]) + JSON.stringify(specifier(copy, to)) + content.slice(range[1]);
			}
			await write(copy, content);
		}
	}
	// After the copies and stubs, which read the modules as they were built.
	for (const [file, module] of modules) {
		if (module.client) await writeFile(file, module.source.replace(/["']use client["'];?\r?\n/, ""));
	}
}
