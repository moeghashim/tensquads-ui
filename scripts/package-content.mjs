import { readFile } from "node:fs/promises";
import { join } from "node:path";

const REQUIRED = [
	"package.json",
	"README.md",
	"THIRD_PARTY_NOTICES.md",
	"llms.txt",
	"packages/ui/dist/react/index.js",
	"packages/ui/dist/styles/styles.css",
	"packages/ui/dist/tokens/tokens.css",
	"packages/ui/dist/fonts.css",
	"packages/ui/dist/cli/tensquads-ui.mjs",
	"packages/ui/dist/cli/release-address.mjs",
	"packages/ui/dist/squadmates/portraits/petra-bust-64.webp",
	"packages/ui/src/react/Button/Button.md",
	"templates/owner-home/README.md",
];
const FORBIDDEN = [
	["test", /(?:^|\/)(?:__tests__|tests?)(?:\/|$)|(?:\.test|\.spec|test-setup)\.[cm]?[jt]sx?$/i],
	["fixture", /(?:^|\/)fixtures?\/.*\.[cm]?[jt]sx?$|\.fixture\./i],
	["secret file", /(?:^|\/)(?:\.env[^/]*|\.npmrc|\.dev\.vars)$|\.(?:pem|key|p12)$/i],
	["library source", /^packages\/ui\/src\/(?!.*\.md$)/],
];
const SECRET =
	/-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk-ant-[\w-]{20,}|\bgh[pousr]_[A-Za-z0-9]{36}|\bAKIA[0-9A-Z]{16}\b/;

/** Throws unless the packed files are what an app needs, with no test, fixture or secret. */
export async function checkPackageContent(root, paths) {
	const found = new Set(paths);
	const problems = REQUIRED.filter((path) => !found.has(path)).map((path) => `missing ${path}`);
	for (const path of paths) {
		for (const [kind, pattern] of FORBIDDEN) {
			if (pattern.test(path)) problems.push(`${kind}: ${path}`);
		}
		if (/\.(?:[cm]?[jt]sx?|json|md|txt|css)$/.test(path) && SECRET.test(await readFile(join(root, path), "utf8"))) {
			problems.push(`secret text: ${path}`);
		}
	}
	if (problems.length > 0) throw new Error(`The packed file is wrong:\n${problems.join("\n")}`);
}
