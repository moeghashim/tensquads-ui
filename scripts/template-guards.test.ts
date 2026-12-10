// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build, parseSync } from "vite";
import { describe, expect, test } from "vitest";
import {
	extractReadmeH2Headings,
	parseTemplateReadmeFiles,
	parseTemplateSiblingDependencies,
	REQUIRED_TEMPLATE_README_SECTIONS,
} from "../apps/preview/src/template-readme";

const root = fileURLToPath(new URL("../", import.meta.url));
const templatesRoot = join(root, "templates");

const rootPackage = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
	exports: Record<string, unknown>;
};

const uiSdkReactPackage = JSON.parse(
	readFileSync(join(root, "node_modules/@ui-sdk/react/package.json"), "utf8"),
) as {
	exports: Record<string, unknown>;
};

const publicPackageExports = Object.keys(rootPackage.exports);
const publicUiSdkReactEntries = new Set(
	Object.keys(uiSdkReactPackage.exports)
		.filter((key) => key.startsWith("./") && !key.startsWith("./internal") && !key.includes("*"))
		.map((key) => `@ui-sdk/react/${key.slice(2)}`),
);

const ALLOWED_TEST_IMPORTS = new Set([
	"vitest",
	"react-dom/client",
	"react-dom/server",
	"@testing-library/react",
	"@testing-library/jest-dom",
	"@testing-library/jest-dom/vitest",
	"@testing-library/user-event",
]);

function isPublicTensquadsExport(specifier: string): boolean {
	if (!specifier.startsWith("@tensquads/ui/")) return false;
	const subpath = `./${specifier.slice("@tensquads/ui/".length)}`;
	for (const exportKey of publicPackageExports) {
		if (exportKey === subpath) return true;
		if (exportKey.endsWith("/*")) {
			const prefix = exportKey.slice(0, -1);
			if (subpath.startsWith(prefix) && subpath.length > prefix.length) return true;
		}
	}
	return false;
}

function collectFiles(directory: string): string[] {
	const results: string[] = [];
	for (const entry of readdirSync(directory, { withFileTypes: true })) {
		if (entry.name.startsWith(".")) continue;
		const fullPath = join(directory, entry.name);
		if (entry.isDirectory()) {
			results.push(...collectFiles(fullPath));
		} else if (entry.isFile()) {
			results.push(fullPath);
		}
	}
	return results.sort();
}

function isTestFile(filePath: string): boolean {
	return /\.test\.tsx?$/.test(filePath);
}

function validateTemplateImport({
	specifier,
	importerPath,
	templateName,
	siblingDependencies,
}: {
	specifier: string;
	importerPath: string;
	templateName: string;
	siblingDependencies: ReadonlySet<string>;
}): string | null {
	if (specifier === "react" || specifier === "react-dom") return null;
	if (isPublicTensquadsExport(specifier)) return null;
	if (publicUiSdkReactEntries.has(specifier)) return null;
	if (isTestFile(importerPath) && ALLOWED_TEST_IMPORTS.has(specifier)) return null;

	if (specifier.startsWith("./") || specifier.startsWith("../")) {
		const target = resolve(dirname(importerPath), specifier);
		const relFromTemplates = relative(templatesRoot, target).replaceAll("\\", "/");
		if (relFromTemplates.startsWith("../") || relFromTemplates === "..") {
			return `relative import "${specifier}" escapes templates/`;
		}
		const targetTemplate = relFromTemplates.split("/")[0];
		if (targetTemplate === templateName) return null;
		if (targetTemplate && siblingDependencies.has(targetTemplate)) return null;
		return `relative import "${specifier}" targets sibling template "${targetTemplate}", which is not listed as a dependency in templates/${templateName}/README.md`;
	}

	return `disallowed import "${specifier}"`;
}

async function validateTemplateSource(
	source: string,
	importerPath: string,
	templateName: string,
	siblingDependencies: ReadonlySet<string>,
): Promise<string[]> {
	const errors: string[] = [];
	await build({
		configFile: false,
		root,
		logLevel: "silent",
		oxc: { jsx: { runtime: "classic" } },
		plugins: [
			{
				name: "template-import-policy",
				enforce: "pre",
				load(id) {
					if (id !== importerPath) return;
					// Preserve type dependencies at the resolver boundary before TypeScript erases them.
					const { module } = parseSync(importerPath, source);
					const typeDependencies = [
						...module.staticImports
							.filter((item) => item.entries.some((entry) => entry.isType))
							.map((item) => item.moduleRequest.value),
						...module.staticExports.flatMap((item) =>
							item.entries.flatMap((entry) => (entry.isType && entry.moduleRequest ? [entry.moduleRequest.value] : [])),
						),
					];
					return `${source}\n${typeDependencies.map((specifier) => `import ${JSON.stringify(specifier)};`).join("\n")}`;
				},
				resolveId(specifier, importer, options) {
					if (!importer) return importerPath;
					if (options.kind === "require-call") {
						errors.push("require() is not allowed in templates");
					}
					const error = validateTemplateImport({ specifier, importerPath, templateName, siblingDependencies });
					if (error) errors.push(error);
					return { id: specifier, external: true };
				},
			},
		],
		build: {
			write: false,
			minify: false,
			lib: { entry: importerPath, formats: ["es"] },
			rolldownOptions: { treeshake: false },
		},
	});
	return errors;
}

const templateDirectories = readdirSync(templatesRoot, { withFileTypes: true })
	.filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
	.map((entry) => entry.name)
	.sort();

describe("template sibling declarations", () => {
	test.each([
		["This template does not require `templates/app-shell/`.", []],
		["Copy `templates/products/` and its sibling folder `templates/app-shell/`.", ["app-shell"]],
		["For a complete workspace page, also copy `templates/app-shell/` as a sibling folder.", ["app-shell"]],
		["See [App shell](../app-shell/README.md).", []],
		["Do not copy `templates/app-shell/` as a sibling folder.", []],
		["Use without the sibling folder `templates/app-shell/`.", []],
		["No sibling folder `templates/app-shell/` is needed.", []],
		["Copy `../app-shell/` as a sibling folder.", []],
		[
			"This does not need a shell. Copy `templates/app-shell/` as a sibling folder. See `templates/chat/`.",
			["app-shell"],
		],
	])("extracts only affirmative sibling declarations: %s", async (sentence, expected) => {
		const dependencies = parseTemplateSiblingDependencies(`## Copy it\n\n${sentence}`, "products");
		expect(dependencies).toEqual(expected);
		const errors = await validateTemplateSource(
			'import { AppShell } from "../app-shell/AppShell";',
			join(templatesRoot, "products/fixture.tsx"),
			"products",
			new Set(dependencies),
		);
		expect(errors.length).toBe(expected.length === 0 ? 1 : 0);
	});

	test("onboarding declares no sibling dependencies", () => {
		const readme = readFileSync(join(templatesRoot, "onboarding/README.md"), "utf8");
		expect(parseTemplateSiblingDependencies(readme, "onboarding")).toEqual([]);
	});
});

describe("template import guard", () => {
	test("rejects internal, third-party and undeclared sibling imports", () => {
		const importerPath = join(templatesRoot, "dashboard", "Dashboard.tsx");
		const noSiblings = new Set<string>();
		expect(
			validateTemplateImport({
				specifier: "../../packages/ui/src/icons/icons",
				importerPath,
				templateName: "dashboard",
				siblingDependencies: noSiblings,
			}),
		).toContain("escapes templates/");
		expect(
			validateTemplateImport({
				specifier: "@tensquads/ui/internal/icons",
				importerPath,
				templateName: "dashboard",
				siblingDependencies: noSiblings,
			}),
		).toContain("disallowed import");
		expect(
			validateTemplateImport({
				specifier: "@ui-sdk/react/internal/foo",
				importerPath,
				templateName: "dashboard",
				siblingDependencies: noSiblings,
			}),
		).toContain("disallowed import");
		expect(
			validateTemplateImport({
				specifier: "../app-shell/AppShell",
				importerPath,
				templateName: "dashboard",
				siblingDependencies: noSiblings,
			}),
		).toContain("not listed as a dependency");
		expect(
			validateTemplateImport({
				specifier: "../app-shell/AppShell",
				importerPath,
				templateName: "dashboard",
				siblingDependencies: new Set(["app-shell"]),
			}),
		).toBeNull();
	});

	test.each([
		[
			'import "forbidden-package";\nimport { Button } from "@tensquads/ui/react";',
			'disallowed import "forbidden-package"',
		],
		['export * from "forbidden-package";', 'disallowed import "forbidden-package"'],
		['import type { Value } from "forbidden-package";', 'disallowed import "forbidden-package"'],
		['export type { Value } from "forbidden-package";', 'disallowed import "forbidden-package"'],
		['const module = import("forbidden-package");', 'disallowed import "forbidden-package"'],
		['const module = require("@tensquads/ui/react");', "require() is not allowed in templates"],
		['import "@tensquads/ui/internal/icons";', 'disallowed import "@tensquads/ui/internal/icons"'],
		[
			'import "../app-shell/app-shell.css";',
			'relative import "../app-shell/app-shell.css" targets sibling template "app-shell", which is not listed as a dependency in templates/dashboard/README.md',
		],
	])("rejects forbidden dependency fixtures: %s", async (source, expected) => {
		expect(
			await validateTemplateSource(source, join(templatesRoot, "dashboard/fixture.tsx"), "dashboard", new Set()),
		).toEqual([expected]);
	});

	test.each(["react-dom/client", "react-dom/server"])("allows %s only in test files", async (specifier) => {
		const source = `import ${JSON.stringify(specifier)};`;
		expect(
			await validateTemplateSource(source, join(templatesRoot, "dashboard/fixture.tsx"), "dashboard", new Set()),
		).toEqual([`disallowed import "${specifier}"`]);
		expect(
			await validateTemplateSource(source, join(templatesRoot, "dashboard/fixture.test.tsx"), "dashboard", new Set()),
		).toEqual([]);
	});

	test("accepts public imports, re-exports, dynamic imports and documented siblings", async () => {
		const source = `
			import "./dashboard.css";
			import type { Locale } from "@tensquads/ui/schemas";
			import { Button } from "@tensquads/ui/react";
			export { Icon } from "@tensquads/ui/icons";
			const module = import("react");
			import { AppShell } from "../app-shell/AppShell";
		`;
		expect(
			await validateTemplateSource(
				source,
				join(templatesRoot, "dashboard/fixture.tsx"),
				"dashboard",
				new Set(["app-shell"]),
			),
		).toEqual([]);
	});

	test("every .ts and .tsx file under templates/ imports only allowed entries", async () => {
		const violations: string[] = [];

		for (const templateName of templateDirectories) {
			const templateDir = join(templatesRoot, templateName);
			const readme = readFileSync(join(templateDir, "README.md"), "utf8");
			const siblingDependencies = new Set(parseTemplateSiblingDependencies(readme, templateName));
			const tsFiles = collectFiles(templateDir).filter((file) => /\.tsx?$/.test(file));

			for (const filePath of tsFiles) {
				const sourceText = readFileSync(filePath, "utf8");
				for (const error of await validateTemplateSource(sourceText, filePath, templateName, siblingDependencies)) {
					violations.push(`${relative(root, filePath)}: ${error}`);
				}
			}
		}

		expect(violations).toEqual([]);
	});
});

describe("template README guard", () => {
	test("every template README has the required sections in exact order", () => {
		for (const templateName of templateDirectories) {
			const readme = readFileSync(join(templatesRoot, templateName, "README.md"), "utf8");
			expect(extractReadmeH2Headings(readme), `templates/${templateName}/README.md`).toEqual([
				...REQUIRED_TEMPLATE_README_SECTIONS,
			]);
		}
	});

	test("every non-test file in templates/<name>/ is named in its README.md and no stale files are listed", () => {
		for (const templateName of templateDirectories) {
			const templateDir = join(templatesRoot, templateName);
			const readme = readFileSync(join(templateDir, "README.md"), "utf8");
			const listedFiles = new Set(parseTemplateReadmeFiles(readme));
			const diskFiles = collectFiles(templateDir)
				.map((filePath) => relative(templateDir, filePath).replaceAll("\\", "/"))
				.filter((relPath) => relPath !== "README.md" && !isTestFile(relPath));

			for (const relPath of diskFiles) {
				expect(
					listedFiles.has(relPath),
					`templates/${templateName}/README.md must list "${relPath}" in ## Files`,
				).toBe(true);
			}

			const diskSet = new Set(diskFiles);
			for (const listed of listedFiles) {
				expect(
					diskSet.has(listed),
					`templates/${templateName}/README.md lists "${listed}", which does not exist on disk`,
				).toBe(true);
			}
		}
	});
});
