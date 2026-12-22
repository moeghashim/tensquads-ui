import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const script = resolve("scripts/ci-browser-packages.mjs");
const AZURE = "http://azure.archive.ubuntu.com/ubuntu/";
const ARCHIVE = "http://archive.ubuntu.com/ubuntu/";
const SIGNED_BY = "Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg";
const PACKAGES = ["fonts-one", "libtwo1"];

// The fake commands keep their state in $FAKE: a log of calls and the set of installed packages.
const fakes: Record<string, string> = {
	sudo: `#!/bin/sh\nexec "$@"\n`,
	chown: `#!/bin/sh\nexit 0\n`,
	// $SLOW_MIRROR makes the time limit pass, as coreutils \`timeout\` reports it.
	timeout: `#!/bin/sh
echo "limit $2" >> "$FAKE/log"
shift 2
for option; do
	case "$option" in Dir::Etc::sourceparts=*)
		if [ -n "$SLOW_MIRROR" ] && grep -rq "$SLOW_MIRROR" "\${option#*=}"; then
			sed -n 's/^URIs: //p' "\${option#*=}"/*.sources >> "$FAKE/log"
			exit 124
		fi ;;
	esac
done
exec "$@"
`,
	"apt-get": `#!/bin/sh
for option; do
	case "$option" in
	Dir::Etc::sourcelist=*) main="\${option#*=}" ;;
	Dir::Etc::sourceparts=*) parts="\${option#*=}" ;;
	Dir::Cache::Archives=*) archives="\${option#*=}" ;;
	update) action=update ;;
	--download-only) action=download ;;
	--no-download) action=install ;;
	esac
done
{
	printf '%s\\n' "$@"
	cat "$main" "$parts"/*
} >> "$FAKE/apt-inputs" || exit 1
mirror=$(sed -n 's/^URIs: //p' "$parts"/*.sources)
echo "apt-get $action $mirror" >> "$FAKE/log"
[ "$action" = update ] && [ -n "$BAD_MIRROR" ] && [ "$mirror" = "$BAD_MIRROR" ] && exit 100
if [ "$action" != update ]; then
	while [ "$#" -gt 0 ]; do
		option=$1
		shift
		case "$option" in --download-only|--no-download) break ;; esac
	done
	printf '%s\\n' "$@" > "$FAKE/$action-packages"
fi
if [ "$action" = download ]; then
	for name; do echo "$name from $mirror" > "$archives/\${name}_1_all.deb"; done
fi
if [ "$action" = install ]; then
	if [ -n "$BROKEN_INSTALL" ] && [ ! -f "$FAKE/broken" ]; then : > "$FAKE/broken"; exit 100; fi
	printf '%s\\n' "$@" > "$FAKE/installed"
fi
`,
	dpkg: `#!/bin/sh
echo "dpkg $*" >> "$FAKE/log"
[ -n "$BROKEN_DPKG" ] && exit 1
printf '%s\\n' fonts-one libtwo1 > "$FAKE/installed"
`,
	"dpkg-query": `#!/bin/sh
shift 2
for name; do grep -qx "$name" "$FAKE/installed" 2>/dev/null || exit 1; echo installed; done
`,
	pnpm: `#!/bin/sh
echo "pnpm $*" >> "$FAKE/log"
apt-get install -s --no-install-recommends ${PACKAGES.join(" ")}
`,
};

const temporary: string[] = [];

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function machine(mirrorList = `${AZURE}\tpriority:1\n${ARCHIVE}\tpriority:2\nhttps://vendor.example/ubuntu\n`) {
	const root = mkdtempSync(join(tmpdir(), "browser-packages-test-"));
	temporary.push(root);
	const bin = join(root, "bin");
	const apt = join(root, "apt");
	const debs = join(root, ".cache/tensquads-debs");
	mkdirSync(bin);
	mkdirSync(join(apt, "sources.list.d"), { recursive: true });
	for (const [name, text] of Object.entries(fakes)) writeFileSync(join(bin, name), text, { mode: 0o755 });
	const source = `Types: deb\nURIs: mirror+file:/etc/apt/apt-mirrors.txt\nSuites: noble\n${SIGNED_BY}\n`;
	writeFileSync(join(apt, "sources.list.d/ubuntu.sources"), source);
	writeFileSync(join(apt, "apt-mirrors.txt"), mirrorList);

	const run = (env: Record<string, string> = {}) => {
		rmSync(join(root, "log"), { force: true });
		const result = spawnSync(process.execPath, [script], {
			encoding: "utf8",
			env: {
				...process.env,
				PATH: `${bin}${delimiter}${process.env.PATH}`,
				FAKE: root,
				APT_DIR: apt,
				HOME: root,
				SLOW_MIRROR: "",
				BAD_MIRROR: "",
				BROKEN_DPKG: "",
				BROKEN_INSTALL: "",
				...env,
			},
		});
		const log = existsSync(join(root, "log")) ? readFileSync(join(root, "log"), "utf8").trim().split("\n") : [];
		return { ...result, log, output: `${result.stdout}${result.stderr}` };
	};
	/** A new runner with the same cache: nothing is installed. */
	const fresh = () => rmSync(join(root, "installed"), { force: true });
	return { root, apt, debs, run, fresh, source };
}

const debs = (dir: string) => readdirSync(dir).sort();

describe("ci-browser-packages", () => {
	it("downloads the packages of Playwright on a miss and keeps the files", () => {
		const { apt, debs: dir, root, run, source } = machine();
		const result = run();

		expect(result.status, result.output).toBe(0);
		expect(result.log).toContain("pnpm exec playwright install-deps --dry-run chromium");
		expect(result.log.filter((line) => line.startsWith("apt-get"))).toEqual([
			`apt-get update ${AZURE}`,
			`apt-get download ${AZURE}`,
			`apt-get install ${AZURE}`,
		]);
		for (const action of ["download", "install"]) {
			expect(readFileSync(join(root, `${action}-packages`), "utf8").trim().split("\n")).toEqual(PACKAGES);
		}
		// The update and the download have a time limit. The install needs no network and has none.
		const limits = result.log.filter((line) => line.startsWith("limit ")).map((line) => Number(line.slice(6)));
		expect(limits).toHaveLength(2);
		expect(limits[0]).toBe(90);
		expect(limits[1]).toBeGreaterThan(0);
		expect(limits[1]).toBeLessThanOrEqual(90);
		expect(debs(dir)).toEqual(["fonts-one_1_all.deb", "libtwo1_1_all.deb", "manifest.json"]);
		expect(JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8")).packages).toEqual(PACKAGES);
		expect(readFileSync(join(apt, "sources.list.d/ubuntu.sources"), "utf8")).toBe(source);
	});

	it("installs a cached set with dpkg only: no update, no download and no Playwright", () => {
		const { debs: dir, run, fresh } = machine();
		run();
		fresh();
		const result = run();

		expect(result.status, result.output).toBe(0);
		expect(result.log).toEqual([
			`dpkg --auto-deconfigure --force-confdef --force-confold --install ${dir}/fonts-one_1_all.deb ${dir}/libtwo1_1_all.deb`,
		]);
		expect(result.stdout).toContain("Cache hit");
	});

	it.each([
		["a missing file", (dir: string) => rmSync(join(dir, "libtwo1_1_all.deb"))],
		["an extra file", (dir: string) => writeFileSync(join(dir, "other_1_all.deb"), "other")],
		["a cut file", (dir: string) => writeFileSync(join(dir, "libtwo1_1_all.deb"), "lib")],
		["no manifest", (dir: string) => rmSync(join(dir, "manifest.json"))],
		["a broken manifest", (dir: string) => writeFileSync(join(dir, "manifest.json"), "{")],
	])("treats %s as a miss and does not give it to dpkg", (_, damage) => {
		const { debs: dir, run, fresh } = machine();
		run();
		fresh();
		damage(dir);
		const result = run();

		expect(result.status, result.output).toBe(0);
		expect(result.stdout).toContain("Cache miss");
		expect(result.log.some((line) => line.startsWith("dpkg "))).toBe(false);
		expect(result.log).toContain(`apt-get download ${AZURE}`);
		expect(debs(dir)).toEqual(["fonts-one_1_all.deb", "libtwo1_1_all.deb", "manifest.json"]);
	});

	it("treats a set that dpkg does not install as a miss, and does not save a partial set", () => {
		const { debs: dir, run, fresh } = machine();
		run();
		fresh();
		const result = run({ BROKEN_DPKG: "1" });

		expect(result.status, result.output).toBe(0);
		expect(result.stdout).toContain("the cached files did not install");
		expect(result.log).toContain(`apt-get install ${AZURE}`);
		expect(existsSync(dir)).toBe(false);
	});

	it.each([
		["a slow mirror", { SLOW_MIRROR: AZURE }, "time limit of attempt 1 passed"],
		["a failing mirror", { BAD_MIRROR: AZURE }, "apt-get exited 100"],
	])("uses the next Ubuntu mirror after %s", (_, env, message) => {
		const { debs: dir, run } = machine();
		const result = run(env);

		expect(result.status, result.output).toBe(0);
		expect(result.stdout).toContain(message);
		expect(result.log).toContain(`apt-get download ${ARCHIVE}`);
		expect(result.output).not.toContain("vendor.example");
		expect(readFileSync(join(dir, "fonts-one_1_all.deb"), "utf8")).toContain(ARCHIVE);
	});

	it("does not save the files when a failed install came before the good one", () => {
		const { debs: dir, run } = machine();
		const result = run({ BROKEN_INSTALL: "1" });

		expect(result.status, result.output).toBe(0);
		expect(result.log).toContain(`apt-get install ${ARCHIVE}`);
		expect(existsSync(dir)).toBe(false);
	});

	it("fails when no attempt works and leaves nothing to save", () => {
		const { debs: dir, run } = machine(`${ARCHIVE}\n${ARCHIVE}\n`);
		const result = run({ SLOW_MIRROR: "ubuntu.com" });

		expect(result.status).toBe(1);
		expect(result.stderr).toContain("did not install in 3 attempts");
		expect(result.log.filter((line) => line.startsWith("limit"))).toHaveLength(3);
		expect(result.log.filter((line) => line.startsWith("http"))).toEqual([
			ARCHIVE,
			AZURE,
			"http://security.ubuntu.com/ubuntu/",
		]);
		expect(existsSync(dir)).toBe(false);
	});

	it("keeps the signature check of apt on", () => {
		const { apt, root, run } = machine();
		writeFileSync(join(apt, "sources.list"), `deb ${AZURE} noble main\n`);
		writeFileSync(join(apt, "sources.list.d/updates.list"), `deb ${AZURE} noble-updates main\n`);
		const result = run({ BAD_MIRROR: AZURE });

		expect(result.status, result.output).toBe(0);
		const inputs = readFileSync(join(root, "apt-inputs"), "utf8");
		expect(inputs.split("\n").filter((line) => line === SIGNED_BY)).toHaveLength(4);
		expect(inputs).not.toMatch(
			/AllowUnauthenticated|AllowInsecureRepositories|AllowDowngradeToInsecureRepositories|--allow-unauthenticated|--force-yes|Check-Valid-Until/i,
		);
		expect(inputs).not.toMatch(/trusted\s*[:=]\s*(yes|true|1)/i);
	});
});
