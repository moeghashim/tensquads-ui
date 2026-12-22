/**
 * Renders every page of the built gallery one time and writes the answers to dist/client/__pages.
 * Run it after `vite build`. With `--check` it renders nothing: it makes sure that the files are there.
 * Wrangler runs that check before a deploy (scripts/pages-guard.ts).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { galleryOrigin } from "../../../scripts/gallery-origin.ts";
import { componentGroup } from "../src/catalog-groups.ts";
import { adminViews } from "../src/dashboard-copy.ts";
import { locales, pageAddress, pageFile, pagesFolder, themes } from "../src/prerendered.ts";
import { taskJumps } from "../src/task-index.ts";
import { templates } from "../src/template-catalog.ts";

const app = fileURLToPath(new URL("..", import.meta.url));
const client = join(app, "dist/client");
const output = join(client, pagesFolder);
const manifest = join(output, "manifest.json");
const config = join(app, "dist/server/wrangler.json");
const rerun = "Run `pnpm run deploy:preview`, or `pnpm --filter @tensquads/preview run pages` after `vite build`.";

function* navigationAddresses() {
	for (const view of adminViews) yield ["/dashboards/admin", `view=${view}`] as const;
	for (const area of ["components", "templates"] as const) {
		for (const { task } of taskJumps(area, "en").entries) {
			const group = task.kind === "component" ? componentGroup(task.name) : templates[task.name].group;
			if (!group) throw new Error(`Missing group for ${task.name}`);
			yield [`/${area}`, new URLSearchParams({ group, item: task.name }).toString()] as const;
		}
	}
}

async function checkNavigation() {
	for (const [path, rest] of navigationAddresses()) {
		for (const locale of locales) {
			for (const theme of themes) {
				const url = new URL(`${path}?locale=${locale}&theme=${theme}&${rest}`, "https://preview.test");
				const file = await pageFile(url);
				if (!file || !existsSync(join(client, file))) {
					throw new Error(`Missing page for ${url.pathname}${url.search}. ${rerun}`);
				}
			}
		}
	}
}

async function check() {
	// Wrangler runs the same command before `wrangler dev`, where the Worker renders without files.
	if (process.env.WRANGLER_COMMAND === "dev") return;
	if (!existsSync(manifest)) throw new Error(`The rendered pages are missing (${manifest}). ${rerun}`);
	const { files } = JSON.parse(readFileSync(manifest, "utf8")) as { files: string[] };
	const missing = files.filter((file) => !existsSync(join(client, file)));
	if (!files.length || missing.length) {
		throw new Error(`${missing.length} of ${files.length} rendered pages are missing, ${missing[0]} first. ${rerun}`);
	}
	await checkNavigation();
	console.log(`${files.length} rendered pages are present.`);
}

function freePort() {
	return new Promise<number>((resolve, reject) => {
		const server = createServer();
		server.on("error", reject);
		server.listen(0, "127.0.0.1", () => {
			const address = server.address();
			server.close(() => resolve(typeof address === "object" && address ? address.port : 0));
		});
	});
}

/** The built Worker on this machine, where a request has no CPU limit. */
async function startWorker(state: string) {
	const port = await freePort();
	const origin = `http://127.0.0.1:${port}`;
	const wrangler = join(app, "node_modules/wrangler/bin/wrangler.js");
	const flags = ["--config", config, "--ip", "127.0.0.1", "--port", `${port}`, "--inspector-port", "0"];
	const worker = spawn(process.execPath, [wrangler, "dev", ...flags, "--persist-to", state], {
		cwd: app,
		stdio: ["ignore", "pipe", "pipe"],
	});
	let log = "";
	const ready = new Promise<void>((resolve, reject) => {
		const read = (chunk: Buffer) => {
			log = `${log}${chunk}`.slice(-4000);
			if (log.includes("Ready on")) resolve();
		};
		worker.stdout.on("data", read);
		worker.stderr.on("data", read);
		worker.on("exit", (code) => reject(new Error(`The local Worker stopped with code ${code}.\n${log}`)));
	});
	await ready;
	return { origin, stop: () => worker.kill(), log: () => log };
}

const decode = (value: string) =>
	value.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");

async function render() {
	const state = mkdtempSync(join(tmpdir(), "tensquads-pages-"));
	const staging = join(state, "files");
	const started = Date.now();
	// Old files would answer the requests of this run.
	rmSync(output, { recursive: true, force: true });
	const worker = await startWorker(join(state, "worker"));
	try {
		const sitemap = await (await fetch(`${worker.origin}/sitemap.xml`)).text();
		const pages = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, loc = ""]) => new URL(loc).pathname));
		if (!pages.size) throw new Error("The sitemap lists no page.");

		const queue: string[] = [];
		const seen = new Set<string>();
		const examples = new Set<string>();
		/** Puts every language and theme of one address in the queue, one time. */
		const add = (path: string, rest = "") => {
			const key = `${path}?${rest}`;
			if (seen.has(key)) return;
			seen.add(key);
			for (const locale of locales) {
				for (const theme of themes) {
					const query = new URLSearchParams(rest);
					if (theme !== "system") query.set("theme", theme);
					if (locale !== "en") query.set("locale", locale);
					queue.push(`${path}${query.size ? `?${query}` : ""}`);
				}
			}
		};
		/** An address that a page links to or loads in a frame. */
		const follow = (path: string, rest: string) => {
			add(path, rest);
			const query = new URLSearchParams(rest);
			// The browser makes these addresses: the same frame at native width, expanded or fitted.
			if (path.startsWith("/templates/") && query.get("frame") === "true") {
				query.set("isolated", "true");
				query.sort();
				add(path, query.toString());
				query.delete("isolated");
				add(path, query.toString());
			}
			if (path.startsWith("/components/") && query.get("frame") !== "true") {
				if (query.has("example")) examples.add(path);
				query.set("frame", "true");
				query.sort();
				add(path, query.toString());
			}
		};
		/** A phone preview of a guided example also carries the language and theme of the page around it. */
		const addGuideFrames = () => {
			for (const key of [...seen]) {
				const [path = "", rest = ""] = key.split(/\?(.*)/s);
				const query = new URLSearchParams(rest);
				if (!examples.has(path) || query.get("frame") !== "true" || query.has("siteSearch")) continue;
				for (const locale of [undefined, "ar"]) {
					for (const theme of [undefined, "light", "dark"]) {
						if (!locale && !theme) continue;
						query.set("siteSearch", JSON.stringify({ locale, theme }));
						query.sort();
						add(path, query.toString());
					}
				}
			}
		};

		for (const path of pages) follow(path, "");
		for (const [path, rest] of navigationAddresses()) follow(path, rest);

		const files: string[] = [];
		const links = new Map<string, string>();
		let bytes = 0;
		const renderPage = async (address: string) => {
			const url = new URL(address, worker.origin);
			const response = await fetch(url, { headers: { Accept: "text/html" }, redirect: "manual" });
			const html = await response.text();
			const type = response.headers.get("Content-Type") ?? "";
			// React marks a part that failed on the server with this comment, and still answers 200.
			if (response.status !== 200 || !type.startsWith("text/html") || html.includes("<!--$!-->")) {
				throw new Error(`${address} did not render: status ${response.status}, ${type}.\n${worker.log()}`);
			}
			const file = await pageFile(url);
			if (!file) throw new Error(`${address} has no file name.`);
			const target = join(staging, file.slice(pagesFolder.length));
			mkdirSync(dirname(target), { recursive: true });
			writeFileSync(target, html);
			files.push(file);
			bytes += Buffer.byteLength(html);
			for (const [, tag, value = ""] of html.matchAll(/<(a|iframe)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
				const link = new URL(decode(value), url);
				if (link.origin !== url.origin && link.origin !== galleryOrigin) continue;
				const destination = link.pathname + link.search;
				const opensFrame = link.searchParams.has("frame") || link.searchParams.has("isolated");
				if (tag === "a" && destination !== address && opensFrame) {
					throw new Error(`Frame link ${destination} from ${address} must open a page.`);
				}
				if (links.has(destination)) continue;
				links.set(destination, address);
				if (!pages.has(link.pathname)) continue;
				const found = pageAddress(link);
				if (!found) throw new Error(`Unsupported address ${destination} from ${address}.`);
				follow(found.path, found.rest);
			}
		};

		let next = 0;
		const drain = async () => {
			const running = new Set<Promise<void>>();
			while (next < queue.length || running.size) {
				while (next < queue.length && running.size < 8) {
					const task: Promise<void> = renderPage(queue[next++] as string).then(() => {
						running.delete(task);
					});
					running.add(task);
				}
				await Promise.race(running);
			}
		};
		await drain();
		addGuideFrames();
		await drain();

		for (const [destination, source] of links) {
			const url = new URL(destination, worker.origin);
			if (pages.has(url.pathname)) {
				const file = await pageFile(url);
				if (file && existsSync(join(staging, file.slice(pagesFolder.length)))) continue;
			} else {
				const response = await fetch(url, { method: "HEAD" });
				if (response.ok && !pages.has(new URL(response.url).pathname)) continue;
			}
			throw new Error(`Missing file for ${destination} linked from ${source}.`);
		}

		const addresses = [...seen].map((key) => key.replace(/\?$/, "")).sort();
		mkdirSync(client, { recursive: true });
		writeFileSync(join(staging, "manifest.json"), JSON.stringify({ addresses, files: files.sort() }));
		renameSync(staging, output);
		await checkNavigation();
		const seconds = ((Date.now() - started) / 1000).toFixed(1);
		console.log(
			`Rendered ${files.length} files for ${seen.size} addresses of ${pages.size} pages: ${(bytes / 1e6).toFixed(1)} MB in ${seconds} s.`,
		);
	} finally {
		worker.stop();
		rmSync(state, { recursive: true, force: true });
	}
}

try {
	if (process.argv.includes("--check")) await check();
	else await render();
} catch (error) {
	console.error(error);
	process.exit(1);
}
