#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { cp, mkdir, readdir, stat } from "node:fs/promises";
import { basename, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

function defaultSourceDir() {
	return fileURLToPath(new URL("../squadmates/portraits/", import.meta.url));
}

export function suggestBaseUrl(targetDir) {
	const normalized = targetDir.replaceAll("\\", "/").replace(/\/+$/, "").replace(/^\.\//, "");
	if (!isAbsolute(targetDir)) {
		if (normalized === "public") return "/";
		if (normalized.startsWith("public/")) return `/${normalized.slice("public/".length)}`;
		if (normalized.length > 0 && !normalized.startsWith("..")) return `/${normalized}`;
	}
	const leaf = basename(normalized);
	return leaf ? `/${leaf}` : "/squadmates/portraits";
}

export async function copyPortraits(targetDir, { sourceDir = defaultSourceDir() } = {}) {
	let sourceInfo;
	try {
		sourceInfo = await stat(sourceDir);
	} catch {
		throw new Error(`Portrait source folder is missing: ${sourceDir}`);
	}
	if (!sourceInfo.isDirectory()) {
		throw new Error(`Portrait source path is not a directory: ${sourceDir}`);
	}

	const entries = await readdir(sourceDir, { withFileTypes: true });
	const files = entries
		.filter((entry) => entry.isFile() && entry.name.endsWith(".webp"))
		.map((entry) => entry.name)
		.sort((left, right) => left.localeCompare(right));

	if (files.length === 0) {
		throw new Error(`No portrait .webp files found in source folder: ${sourceDir}`);
	}

	const resolvedTarget = resolve(targetDir);
	await mkdir(resolvedTarget, { recursive: true });
	await Promise.all(files.map((file) => cp(join(sourceDir, file), join(resolvedTarget, file))));

	return {
		count: files.length,
		files,
		targetDir: resolvedTarget,
		baseUrl: suggestBaseUrl(targetDir),
	};
}

export async function runCli(argv, { stdout = console.log, stderr = console.error, sourceDir } = {}) {
	const [command, targetDir, ...rest] = argv;
	if (command === "--help" || command === "-h") {
		stdout("Usage: tensquads-ui copy-portraits <dir>");
		return 0;
	}
	if (command !== "copy-portraits" || !targetDir || rest.length > 0) {
		stderr("Usage: tensquads-ui copy-portraits <dir>");
		return 1;
	}
	try {
		const result = await copyPortraits(targetDir, sourceDir ? { sourceDir } : undefined);
		stdout(
			`Copied ${result.count} portrait files to ${result.targetDir}. Pass baseUrl="${result.baseUrl}" to <SquadmatePortraits>.`,
		);
		return 0;
	} catch (error) {
		stderr(error instanceof Error ? error.message : String(error));
		return 1;
	}
}

const isEntrypoint = (() => {
	if (!process.argv[1]) return false;
	try {
		return pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url;
	} catch {
		return false;
	}
})();

if (isEntrypoint) {
	process.exitCode = await runCli(process.argv.slice(2));
}
