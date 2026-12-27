// @vitest-environment node
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { releaseAddress } from "./release-address.mjs";
import { closestName, copyPortraits, runCli, suggestBaseUrl } from "./tensquads-ui.mjs";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const templateNames = readdirSync(join(root, "templates"), { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => entry.name)
	.sort((left, right) => Number(right === "owner-home") - Number(left === "owner-home") || left.localeCompare(right));
const toPosix = (path: string) => path.split(sep).join("/");
const tempDirs: string[] = [];

async function makeTempDir() {
	const dir = await mkdtemp(join(tmpdir(), "tensquads-ui-cli-"));
	tempDirs.push(dir);
	return dir;
}

async function run(argv: string[], cwd = tmpdir()) {
	const out: string[] = [];
	const err: string[] = [];
	const code = await runCli(argv, { cwd, stdout: (line) => out.push(line), stderr: (line) => err.push(line) });
	return { code, out: out.join("\n"), err: err.join("\n") };
}

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("tensquads-ui copy-portraits", () => {
	it("copies every shipped portrait crop into a new directory and prints count and baseUrl", async () => {
		const root = await makeTempDir();
		const target = join(root, "public/squadmates/portraits");
		const out: string[] = [];
		const err: string[] = [];

		const code = await runCli(["copy-portraits", target], {
			stdout: (line) => out.push(line),
			stderr: (line) => err.push(line),
		});

		expect(code).toBe(0);
		expect(err).toEqual([]);
		const copied = (await readdir(target)).filter((name) => name.endsWith(".webp"));
		expect(copied).toHaveLength(52);
		expect(out).toEqual([
			`Copied 52 portrait files to ${target}. Pass baseUrl="/squadmates/portraits" to <SquadmatePortraits>.`,
		]);
	});

	it.each([
		["public/squadmates/portraits", "/squadmates/portraits"],
		["static/portraits", null],
	])("returns the copy URL and succeeds for %s", async (destination, baseUrl) => {
		const root = await makeTempDir();
		const target = join(root, destination);
		const result = await copyPortraits(target);
		expect(result.baseUrl).toBe(baseUrl);
		expect(result.count).toBe(52);
		expect(await readdir(target)).toHaveLength(52);
	});

	it("copies outside public without guessing a URL and prints serving instructions", async () => {
		const root = await makeTempDir();
		const target = join(root, "static/portraits");
		const out: string[] = [];
		const err: string[] = [];
		const code = await runCli(["copy-portraits", target], {
			stdout: (line) => out.push(line),
			stderr: (line) => err.push(line),
		});

		expect(code).toBe(0);
		expect(err).toEqual([]);
		expect(await readdir(target)).toHaveLength(52);
		expect(out).toEqual([
			`Copied 52 portrait files to ${target}. Serve this folder and pass its URL to <SquadmatePortraits baseUrl=…>.`,
		]);
	});

	it("exits non-zero with a clear message when the source folder is missing", async () => {
		const root = await makeTempDir();
		const missingSource = join(root, "does-not-exist");
		const target = join(root, "out");
		const out: string[] = [];
		const err: string[] = [];

		const code = await runCli(["copy-portraits", target], {
			stdout: (line) => out.push(line),
			stderr: (line) => err.push(line),
			sourceDir: missingSource,
		});

		expect(code).toBe(1);
		expect(out).toEqual([]);
		expect(err[0]).toContain("Portrait source folder is missing");
		expect(err[0]).toContain(missingSource);
	});

	it("rejects copyPortraits when the source folder has no webp files", async () => {
		const root = await makeTempDir();
		const emptySource = await makeTempDir();
		await expect(copyPortraits(join(root, "out"), { sourceDir: emptySource })).rejects.toThrow(
			"No portrait .webp files found",
		);
	});

	it.each([
		["/app/public/squadmates/portraits", "/squadmates/portraits"],
		["public/squadmates/portraits", "/squadmates/portraits"],
		["./public/x", "/x"],
		["./public/portraits/", "/portraits"],
		["C:\\app\\public\\squadmates\\portraits", "/squadmates/portraits"],
		["public", "/"],
		["static/portraits", null],
		["/app/static/portraits", null],
		["public/assets/public/squadmates/portraits", "/squadmates/portraits"],
		["publicity/portraits", null],
	])("uses the last exact public segment to suggest the URL for %s", (destination, baseUrl) => {
		expect(suggestBaseUrl(destination)).toBe(baseUrl);
	});
});

describe("tensquads-ui --help", () => {
	const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
	const install = `npm install ${releaseAddress(version)}`;

	it.each([["--help"], ["-h"], ["help"], ["add", "--help"]])(
		"shows each command with an example for %s",
		async (...argv) => {
			const { code, out } = await run(argv);
			expect(code).toBe(0);
			expect(out.match(/npm install .+/g)).toEqual([install]);
			for (const command of ["list", "add", "docs", "copy-portraits"]) {
				expect(out).toContain(`npx tensquads-ui ${command}`);
			}
			expect(out).not.toContain("\u001b");
		},
	);

	it("fails with the help when there is no command", async () => {
		const { code, err } = await run([]);
		expect(code).toBe(1);
		expect(err.match(/npm install .+/g)).toEqual([install]);
		expect(err).toContain("npx tensquads-ui add");
	});

	it.each([
		[["lst"], 'Unknown command "lst". Did you mean "list"?'],
		[["list", "--yaml"], 'Unknown option "--yaml" for list.'],
		[["list", ""], "Usage: tensquads-ui list [--json]"],
		[["docs", ""], "Usage: tensquads-ui docs [Component]"],
		[["add", ""], "Usage: tensquads-ui add <template> [dir]"],
		[["add", "dashboard", ""], "Usage: tensquads-ui add <template> [dir]"],
		[["copy-portraits", ""], "Usage: tensquads-ui copy-portraits <dir>"],
		[["list", "extra"], "Usage: tensquads-ui list [--json]"],
		[["add"], "Usage: tensquads-ui add <template> [dir] [--force] [--dry-run]"],
		[["docs", "Card", "Button"], "Usage: tensquads-ui docs [Component]"],
		[["copy-portraits"], "Usage: tensquads-ui copy-portraits <dir>"],
	])("refuses %j", async (argv, message) => {
		const cwd = await makeTempDir();
		const { code, out, err } = await run(argv, cwd);
		expect(await readdir(cwd)).toEqual([]);
		expect(code).toBe(1);
		expect(out).toBe("");
		expect(err).toContain(message);
	});

	it.each([
		["dashbord", "dashboard"],
		["SidebarAgent", "sidebar"],
		["team", "team-board"],
	])("suggests a name for %s", (input, expected) => {
		expect(closestName(input, ["dashboard", "sidebar", "team-board", "list"])).toBe(expected);
	});
});

describe("tensquads-ui list", () => {
	it("prints each template with one line", async () => {
		const { code, out } = await run(["list"]);
		expect(code).toBe(0);
		const rows = out.split("\n\n")[0]?.split("\n") ?? [];
		expect(rows.map((row) => row.split(" ")[0])).toEqual(templateNames);
		for (const row of rows) expect(row).toMatch(/^\S+ +[^`]+\.$/);
	});

	it("prints the same as JSON and names the folders that a template needs", async () => {
		const { out } = await run(["list", "--json"]);
		const rows = JSON.parse(out) as { name: string; description: string; requires: string[] }[];
		expect(rows.map(({ name }) => name)).toEqual(templateNames);
		expect(rows.find(({ name }) => name === "list-detail")?.requires).toEqual(["app-shell"]);
		expect(rows.find(({ name }) => name === "workflows")?.requires).toEqual(["workflow-builder"]);
		expect(rows.find(({ name }) => name === "dashboard")?.requires).toEqual([]);
	});
});

describe("tensquads-ui add", () => {
	const liveChatWarning =
		"Before you go live, check who is asking: every answer costs you money, and each person may see only their own data.";

	it.each(templateNames)("writes %s with no tests and prints lines that point at real files", async (name) => {
		const cwd = await makeTempDir();
		const { code, out, err } = await run(["add", name], cwd);
		expect(err).toBe("");
		expect(code).toBe(0);
		const written = await readdir(join(cwd, "src/tensquads"), { recursive: true });
		expect(written.filter((file) => file.includes(".test."))).toEqual([]);
		expect(written).toContain(join(name, "README.md"));
		for (const [, path] of out.matchAll(/(?:from|import) "(\.\/[^"]+)"/g)) {
			// A line for vite.config.ts starts at the root of the app, not in src.
			const full = join(cwd, path?.startsWith("./src/") ? "" : "src", path ?? "");
			expect([full, `${full}.tsx`, `${full}.ts`].some(existsSync), path).toBe(
				path?.includes("app-shell/AppShell") ? existsSync(join(cwd, "src/tensquads/app-shell")) : true,
			);
		}
		const styles = [...out.matchAll(/^import "([^"]+\.css)";$/gm)].map(([, path]) => path);
		expect(styles.slice(0, 5)).toEqual(
			["layer", "fonts", "tokens", "styles", "base"].map((file) => `@tensquads/ui/${file}.css`),
		);
		// Each stylesheet of the template has its line, and no line names a missing file.
		for (const path of styles.slice(5)) expect(existsSync(join(cwd, "src", path ?? "")), path).toBe(true);
		for (const file of written.filter((file) => file.startsWith(name + sep) && file.endsWith(".css"))) {
			expect(styles).toContain(`./tensquads/${toPosix(file)}`);
		}
		expect(out).toContain("export default function Page()");
		expect(out.includes("Portraits:")).toBe(name !== "live-chat");
	});

	it("asks for no lang, dir or padding when the template brings them", async () => {
		const own = (await run(["add", "owner-home", "--dry-run"], await makeTempDir())).out;
		expect(own).toContain("The template brings its own page padding.");
		expect(own).toContain('change locale="en" to locale="ar". The template sets lang and dir');
		const shell = (await run(["add", "app-shell", "--dry-run"], await makeTempDir())).out;
		expect(shell).toContain("The template brings its own page padding.");
		expect(shell).toContain('set lang="ar" dir="rtl" on <html>');
		const dashboard = (await run(["add", "dashboard", "--dry-run"], await makeTempDir())).out;
		expect(dashboard).not.toContain("page padding");
		expect(dashboard).toContain('set lang="ar" dir="rtl" on <html>');
	});

	it("prints styles, portraits and the page from CRLF package and template READMEs", async () => {
		const cwd = await makeTempDir();
		const cli = "packages/ui/src/cli/tensquads-ui.mjs";
		for (const path of [cli, "packages/ui/src/cli/release-address.mjs", "package.json", "templates/dashboard"]) {
			await cp(join(root, path), join(cwd, path), { recursive: true });
		}
		for (const path of ["README.md", "templates/dashboard/README.md"]) {
			const markdown = await readFile(join(root, path), "utf8");
			await writeFile(join(cwd, path), markdown.replace(/\r?\n/g, "\r\n"));
		}
		const out = execFileSync(process.execPath, [cli, "add", "dashboard", "--dry-run"], { cwd, encoding: "utf8" });
		expect(out).toContain('import "@tensquads/ui/layer.css";');
		expect(out).toContain('import "./tensquads/dashboard/dashboard.css";');
		expect(out).toContain("npx tensquads-ui copy-portraits");
		expect(out).toContain('return <Dashboard locale="en" />;');
	});

	it("copies a sibling folder that the template imports and names a dependency to install", async () => {
		const cwd = await makeTempDir();
		const { out } = await run(["add", "workflows"], cwd);
		expect(existsSync(join(cwd, "src/tensquads/workflow-builder/demo-workflows.ts"))).toBe(true);
		const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
		expect(out).toContain(`npm install @ui-sdk/react@${manifest.dependencies["@ui-sdk/react"]}`);
	});

	it("prints imports relative to the Vite entry for a custom destination", async () => {
		const cwd = await makeTempDir();
		const { out } = await run(["add", "dashboard", "web/screens"], cwd);
		expect(existsSync(join(cwd, "web/screens/dashboard/Dashboard.tsx"))).toBe(true);
		expect(out).toContain("put these lines in src/main.tsx");
		expect(out).toContain('import "../web/screens/dashboard/dashboard.css";');
		expect(out).toContain("for src/App.tsx:");
		expect(out).toContain('import { Dashboard } from "../web/screens/dashboard/Dashboard";');
		expect(out).toContain("npx tensquads-ui add app-shell web/screens for its files");
		expect(out).toContain('import { AppShell } from "../web/screens/app-shell/AppShell";');
	});

	it.each([
		["app", "tsx"],
		["src/app", "tsx"],
		["app", "jsx"],
		["src/app", "js"],
	])("prints the Next.js paths in %s for %s", async (folder, ext) => {
		const cwd = await makeTempDir();
		await mkdir(join(cwd, folder), { recursive: true });
		await writeFile(join(cwd, folder, `layout.${ext}`), "");
		const { out } = await run(["add", "dashboard"], cwd);
		const path = folder === "app" ? "../src/tensquads" : "../tensquads";
		// The same place and form as the README and Get started.
		expect(out).toContain(`Add these lines at the top of ${folder}/globals.css, in this order:`);
		expect(out).toContain('@import "@tensquads/ui/layer.css";');
		expect(out).toContain(`@import "${path}/dashboard/dashboard.css";`);
		expect(out).not.toMatch(/^import "[^"]+\.css";$/m);
		expect(out).toContain(`Add import "./globals.css"; to ${folder}/layout.${ext} if missing.`);
		expect(out).toContain(`The page, for ${folder}/page.${ext}:`);
		expect(out).toContain(`import { Dashboard } from "${path}/dashboard/Dashboard";`);
	});

	it("writes the route of a chat in a Next.js app and keeps a route of your own", async () => {
		const cwd = await makeTempDir();
		await mkdir(join(cwd, "src/app"), { recursive: true });
		await writeFile(join(cwd, "src/app/layout.tsx"), "");
		const route = join(cwd, "src/app/api/chat/route.ts");

		const first = await run(["add", "live-chat"], cwd);
		expect(first.code).toBe(0);
		expect(await readFile(route, "utf8")).toBe('export { POST } from "../../../tensquads/live-chat/server/next";\n');
		expect(first.out).toContain("src/app/api/chat/route.ts is ready.");
		expect(first.out).toContain(liveChatWarning);
		expect(first.out).toContain("Add suppressHydrationWarning to <html>");
		expect((await run(["add", "live-chat"], cwd)).out).toContain("src/app/api/chat/route.ts is ready.");

		await writeFile(route, "export const POST = mine;\n");
		const second = await run(["add", "live-chat", "--force"], cwd);
		expect(second.code).toBe(0);
		expect(await readFile(route, "utf8")).toBe("export const POST = mine;\n");
		expect(second.out).toContain("is yours and stays");
		expect(second.out).toContain(liveChatWarning);
		expect(second.out).toContain('export { POST } from "../../../tensquads/live-chat/server/next";');
	});

	it.each(["ts", "tsx", "js", "jsx", "mjs"])("keeps an existing app route.%s even with a src layout", async (ext) => {
		const cwd = await makeTempDir();
		await mkdir(join(cwd, "src/app"), { recursive: true });
		await writeFile(join(cwd, "src/app/layout.tsx"), "");
		await mkdir(join(cwd, "app/api/chat"), { recursive: true });
		const route = `app/api/chat/route.${ext}`;
		await writeFile(join(cwd, route), "export const POST = mine;");
		const { code, out } = await run(["add", "live-chat", "--force"], cwd);
		expect(code).toBe(0);
		expect(await readFile(join(cwd, route), "utf8")).toBe("export const POST = mine;");
		expect(existsSync(join(cwd, "src/app/api/chat/route.ts"))).toBe(false);
		expect(out).toContain(`${route} is yours and stays`);
		expect(out).toContain('export { POST } from "../../../src/tensquads/live-chat/server/next";');
	});

	it("tells a Vite app how to serve the chat and what to install", async () => {
		const cwd = await makeTempDir();
		const { out } = await run(["add", "live-chat"], cwd);
		expect(out).toContain('import { chatRoute } from "./src/tensquads/live-chat/server/vite.js";');
		expect(out.match(/^\d+\. /gm)).toEqual(["1. ", "2. ", "3. ", "4. "]);
		const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
		expect(out).toContain(`npm install @anthropic-ai/sdk@${manifest.peerDependencies["@anthropic-ai/sdk"]}`);
		expect(out).toContain("ANTHROPIC_API_KEY=your-key in .env.local");
		expect(out).toContain(liveChatWarning);
		expect(out).toContain('change locale="en" to locale="ar". The template sets lang and dir');
		expect(existsSync(join(cwd, "src/app/api/chat/route.ts"))).toBe(false);
		expect((await run(["add", "dashboard", "--dry-run"], cwd)).out).not.toContain("api/chat");
	});

	it("counts images instead of naming each one", async () => {
		const cwd = await makeTempDir();
		const { out } = await run(["add", "onboarding"], cwd);
		expect(out).toMatch(/\d+ images in src\/tensquads\/onboarding\/assets\/ \(new\)/);
		expect(out).not.toContain(".webp");
	});

	it("refuses an occupied path even when the preflight read returns ENOENT", async () => {
		const cwd = await makeTempDir();
		const folder = join(cwd, "src/tensquads/dashboard");
		await mkdir(folder, { recursive: true });
		const target = join(cwd, "missing");
		await symlink(target, join(folder, "Dashboard.tsx"));

		const { code, err } = await run(["add", "dashboard"], cwd);
		expect(code).toBe(1);
		expect(toPosix(err)).toContain("src/tensquads/dashboard/Dashboard.tsx");
		expect(existsSync(target)).toBe(false);
	});

	it("refuses to overwrite a changed file, names it and writes nothing", async () => {
		const cwd = await makeTempDir();
		await run(["add", "dashboard"], cwd);
		const changed = join(cwd, "src/tensquads/dashboard/Dashboard.tsx");
		const removed = join(cwd, "src/tensquads/dashboard/agent.ts");
		await writeFile(changed, "mine");
		await rm(removed);

		const refused = await run(["add", "dashboard"], cwd);
		expect(refused.code).toBe(1);
		expect(refused.out).toBe("");
		expect(refused.err).toContain("src/tensquads/dashboard/Dashboard.tsx");
		expect(refused.err).toContain("--force");
		expect(await readFile(changed, "utf8")).toBe("mine");
		expect(existsSync(removed)).toBe(false);

		const forced = await run(["add", "dashboard", "--force"], cwd);
		expect(forced.code).toBe(0);
		expect(forced.out).toContain("Added dashboard: 2 files written");
		expect(await readFile(changed, "utf8")).toBe(
			await readFile(join(root, "templates/dashboard/Dashboard.tsx"), "utf8"),
		);
	});

	it("lists and writes nothing in a dry run", async () => {
		const cwd = await makeTempDir();
		const first = await run(["add", "list-detail", "--dry-run"], cwd);
		expect(first.code).toBe(0);
		expect(first.out).toContain("Nothing was written");
		expect(first.out).toContain("src/tensquads/app-shell/AppShell.tsx (new)");
		expect(await readdir(cwd)).toEqual([]);

		await run(["add", "dashboard"], cwd);
		await writeFile(join(cwd, "src/tensquads/dashboard/Dashboard.tsx"), "mine");
		const second = await run(["add", "dashboard", "--dry-run"], cwd);
		expect(second.code).toBe(0);
		expect(second.out).toContain("Dashboard.tsx (changed, needs --force)");
		expect(await readFile(join(cwd, "src/tensquads/dashboard/Dashboard.tsx"), "utf8")).toBe("mine");
	});

	it.each([
		["dashbord", "dashboard"],
		["list-det", "list-detail"],
		["list-detai", "list-detail"],
	])("refuses %s and suggests the closest template", async (input, expected) => {
		const cwd = await makeTempDir();
		const { code, err } = await run(["add", input], cwd);
		expect(code).toBe(1);
		expect(err).toContain(`Did you mean "${expected}"?`);
		expect(await readdir(cwd)).toEqual([]);
	});

	it("reports a file that stands where a folder must go", async () => {
		const cwd = await makeTempDir();
		await writeFile(join(cwd, "src"), "not a folder");
		const { code, err } = await run(["add", "dashboard"], cwd);
		expect(code).toBe(1);
		expect(err).toContain("Cannot write src/tensquads/dashboard/");
	});
});

describe("tensquads-ui docs", () => {
	it("prints the index", async () => {
		const { code, out } = await run(["docs"]);
		expect(code).toBe(0);
		expect(out).toContain((await readFile(join(root, "llms.txt"), "utf8")).trimEnd());
		expect(out).toContain("npx tensquads-ui docs <Component>");
	});

	it.each([
		["OwnerMessage", "packages/ui/src/react/OwnerMessage/OwnerMessage.md"],
		["OwnerMessageView", "packages/ui/src/react/OwnerMessage/OwnerMessage.md"],
		["StatTile", "packages/ui/src/react/StatTile/StatTile.md"],
		["stattile", "packages/ui/src/react/StatTile/StatTile.md"],
		["Icon", "packages/ui/src/icons/Icon.md"],
	])("prints the page of %s", async (name, path) => {
		const { code, out } = await run(["docs", name]);
		expect(code).toBe(0);
		expect(out).toBe((await readFile(join(root, path), "utf8")).trimEnd());
	});

	it("prints the matching page for every component advertised by docs", async () => {
		const { out } = await run(["docs"]);
		const components = out.split(/## Components\r?\n/)[1]?.split(/\r?\n## /)[0] ?? "";
		const names = [...components.matchAll(/^- (\w+): /gm)].map((match) => match[1]!);
		expect(names).toContain("OwnerMessageView");
		for (const name of names) {
			const page = await run(["docs", name]);
			expect(page.code, name).toBe(0);
			expect(page.out.split(/\r?\n/)[0]).toBe(`# ${name}`);
		}
	});

	it("refuses an unknown component with the closest name", async () => {
		const { code, out, err } = await run(["docs", "StatTiles"]);
		expect(code).toBe(1);
		expect(out).toBe("");
		expect(err).toContain('Did you mean "StatTile"?');
	});
});
