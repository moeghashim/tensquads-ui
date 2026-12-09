// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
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

function stripComments(source: string): string {
	return source.replace(/\/\*[\s\S]*?\*\/|(?<![:\\])\/\/[^\n]*/g, "");
}

function extractModuleSpecifiers(sourceText: string): string[] {
	const cleaned = stripComments(sourceText);
	const specifiers: string[] = [];
	const importExportPattern =
		/(?:^|[;\n])\s*(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']|(?:\bimport\s*\(\s*["']([^"']+)["']\s*\))/g;
	for (const match of cleaned.matchAll(importExportPattern)) {
		const specifier = match[1] ?? match[2];
		if (specifier) specifiers.push(specifier);
	}
	return specifiers;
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

const templateDirectories = readdirSync(templatesRoot, { withFileTypes: true })
	.filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
	.map((entry) => entry.name)
	.sort();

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

	test("every .ts and .tsx file under templates/ imports only allowed entries", () => {
		const violations: string[] = [];

		for (const templateName of templateDirectories) {
			const templateDir = join(templatesRoot, templateName);
			const readme = readFileSync(join(templateDir, "README.md"), "utf8");
			const siblingDependencies = new Set(parseTemplateSiblingDependencies(readme, templateName));
			const tsFiles = collectFiles(templateDir).filter((file) => /\.tsx?$/.test(file));

			for (const filePath of tsFiles) {
				const sourceText = readFileSync(filePath, "utf8");
				const specifiers = extractModuleSpecifiers(sourceText);
				for (const specifier of specifiers) {
					const error = validateTemplateImport({
						specifier,
						importerPath: filePath,
						templateName,
						siblingDependencies,
					});
					if (error) {
						violations.push(`${relative(root, filePath)}: ${error}`);
					}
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
