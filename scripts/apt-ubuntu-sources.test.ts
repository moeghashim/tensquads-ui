import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const script = resolve("scripts/apt-ubuntu-sources.sh");

// The ubuntu-24.04 runner image keeps the Ubuntu archive in deb822 form behind a mirror list.
const ubuntuSources = `Types: deb
URIs: mirror+file:/etc/apt/apt-mirrors.txt
Suites: noble noble-updates noble-backports
Components: main universe restricted multiverse
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg

## Ubuntu security updates.
Types: deb
URIs: http://security.ubuntu.com/ubuntu/
Suites: noble-security
Components: main universe restricted multiverse
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
`;
const aptMirrors = "http://azure.archive.ubuntu.com/ubuntu/\tpriority:1\nhttp://archive.ubuntu.com/ubuntu/\tpriority:2\n";
const microsoftList = "deb [arch=amd64,armhf,arm64] https://packages.microsoft.com/ubuntu/24.04/prod noble main\n";
const vendorSources = `Types: deb
URIs: https://download.example.com/linux/ubuntu
Suites: noble
Components: stable
`;
const legacySourcesList = "# Ubuntu sources have moved to /etc/apt/sources.list.d/ubuntu.sources\n";

const dirs: string[] = [];
afterEach(() => {
	for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function aptDir(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "apt-sources-"));
	dirs.push(dir);
	mkdirSync(join(dir, "sources.list.d"));
	for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
	return dir;
}

function run(dir: string, shell = "sh") {
	const result = spawnSync(shell, [script, dir], { encoding: "utf8" });
	return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function listed(dir: string) {
	return readdirSync(join(dir, "sources.list.d")).sort();
}

describe.each(["sh", "dash"].filter((shell) => shell === "sh" || existsSync(`/bin/${shell}`)))(
	"apt-ubuntu-sources.sh under %s",
	(shell) => {
		it("keeps Ubuntu sources and turns off other vendors", () => {
			const dir = aptDir({
				"sources.list": legacySourcesList,
				"apt-mirrors.txt": aptMirrors,
				"sources.list.d/ubuntu.sources": ubuntuSources,
				"sources.list.d/microsoft-prod.list": microsoftList,
				"sources.list.d/vendor.sources": vendorSources,
			});
			const result = run(dir, shell);
			expect(result.stderr).toBe("");
			expect(result.status).toBe(0);
			expect(result.stdout).toContain(`No active entry, left as is: ${dir}/sources.list\n`);
			expect(result.stdout).toContain(
				`Kept: ${dir}/sources.list.d/ubuntu.sources (mirror+file:/etc/apt/apt-mirrors.txt http://security.ubuntu.com/ubuntu/)`,
			);
			expect(result.stdout).toContain(
				`Turned off: ${dir}/sources.list.d/microsoft-prod.list -> ${dir}/sources.list.d/microsoft-prod.list.disabled`,
			);
			expect(result.stdout).toContain(
				`Turned off: ${dir}/sources.list.d/vendor.sources -> ${dir}/sources.list.d/vendor.sources.disabled`,
			);
			expect(result.stdout).toContain("Kept 1 Ubuntu source file(s); turned off 2 other source file(s).");
			expect(listed(dir)).toEqual(["microsoft-prod.list.disabled", "ubuntu.sources", "vendor.sources.disabled"]);
			expect(existsSync(join(dir, "sources.list"))).toBe(true);
		});

		it("keeps one-line Ubuntu entries and skips disabled deb822 stanzas", () => {
			const dir = aptDir({
				"sources.list":
					"deb http://archive.ubuntu.com/ubuntu noble main\n# deb https://packages.microsoft.com/x noble main\ndeb-src [arch=amd64] http://ports.ubuntu.com/ubuntu-ports noble main\n",
				"sources.list.d/old.sources": `Enabled: no\n${vendorSources}`,
			});
			const result = run(dir, shell);
			expect(result.status).toBe(0);
			expect(result.stdout).toContain(
				`Kept: ${dir}/sources.list (http://archive.ubuntu.com/ubuntu http://ports.ubuntu.com/ubuntu-ports)`,
			);
			expect(result.stdout).toContain(`No active entry, left as is: ${dir}/sources.list.d/old.sources`);
			expect(listed(dir)).toEqual(["old.sources"]);
		});

		it("fails without changes when no Ubuntu source is left", () => {
			const dir = aptDir({
				"sources.list.d/microsoft-prod.list": microsoftList,
				"sources.list.d/vendor.sources": vendorSources,
			});
			const result = run(dir, shell);
			expect(result.status).toBe(1);
			expect(result.stderr).toContain(`::error::No Ubuntu apt source would be left in ${dir};`);
			expect(listed(dir)).toEqual(["microsoft-prod.list", "vendor.sources"]);
		});

		it("fails when the apt folder has no source at all", () => {
			const dir = aptDir({});
			const result = run(dir, shell);
			expect(result.status).toBe(1);
			expect(result.stderr).toContain("::error::No Ubuntu apt source would be left");
		});

		it("does not trust a mirror list that is missing or names another host", () => {
			for (const mirrors of [undefined, "https://mirror.example.com/ubuntu/\n"]) {
				const dir = aptDir({
					...(mirrors === undefined ? {} : { "apt-mirrors.txt": mirrors }),
					"sources.list.d/ubuntu.sources": ubuntuSources.split("\n\n")[0]!,
				});
				const result = run(dir, shell);
				expect(result.status).toBe(1);
				expect(result.stdout).toContain(`Turning off: ${dir}/sources.list.d/ubuntu.sources`);
				expect(result.stderr).toContain("::error::No Ubuntu apt source would be left");
				expect(listed(dir)).toEqual(["ubuntu.sources"]);
			}
		});

		it("refuses a file that mixes Ubuntu and other sources", () => {
			const dir = aptDir({
				"sources.list": `deb http://archive.ubuntu.com/ubuntu noble main\n${microsoftList}`,
				"sources.list.d/vendor.sources": vendorSources,
			});
			const result = run(dir, shell);
			expect(result.status).toBe(1);
			expect(result.stderr).toContain(`::error::${dir}/sources.list mixes Ubuntu and other apt sources`);
			expect(listed(dir)).toEqual(["vendor.sources"]);
		});

		it("does not count a look-alike host as Ubuntu", () => {
			const dir = aptDir({
				"sources.list": "deb http://archive.ubuntu.com.example.net/ubuntu noble main\n",
			});
			const result = run(dir, shell);
			expect(result.status).toBe(1);
			expect(result.stderr).toContain("::error::No Ubuntu apt source would be left");
		});
	},
);
