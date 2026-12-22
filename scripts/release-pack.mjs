// Builds and packs release/tensquads-ui.tgz and checks it. It does not publish.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { releaseAddress, releaseTag } from "../packages/ui/src/cli/release-address.mjs";
import { checkPackageContent } from "./package-content.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = join(root, "release");
const { version } = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const tag = releaseTag(version);

// A published release never changes, so a new commit needs a new version.
const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" }).stdout.trim();
const tagged = git("rev-parse", "--verify", "--quiet", `refs/tags/${tag}^{commit}`);
if (tagged && tagged !== git("rev-parse", "HEAD")) {
	throw new Error(`The tag ${tag} is on another commit. Raise the version in package.json.`);
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
// npm pack runs the prepare script, which builds the package.
const packed = execFileSync("npm", ["pack", "--json", "--pack-destination", out], {
	cwd: root,
	encoding: "utf8",
	stdio: ["ignore", "pipe", "inherit"],
});
const [{ filename, version: packedVersion, files }] = JSON.parse(packed);
if (packedVersion !== version) throw new Error(`Packed version ${packedVersion} is not ${version}.`);
const paths = files.map(({ path }) => path);
await checkPackageContent(root, paths);

const file = join(out, "tensquads-ui.tgz");
await rename(join(out, filename), file);
const bytes = await readFile(file);
const top = new Map();
for (const path of paths) {
	const [first, ...rest] = path.split("/");
	const name = rest.length > 0 ? `${first}/` : first;
	top.set(name, (top.get(name) ?? 0) + 1);
}
console.log(`File: ${file}`);
console.log(`Size: ${bytes.length} bytes`);
console.log(`SHA-256: ${createHash("sha256").update(bytes).digest("hex")}`);
console.log(`Content: ${[...top].map(([name, n]) => (name.endsWith("/") ? `${name} (${n})` : name)).join(", ")}`);
console.log(`Tag: ${tag}`);
console.log(`Address: ${releaseAddress(version)}`);
