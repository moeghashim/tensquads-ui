import { execFileSync, spawn } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, rm, writeFile, access } from "node:fs/promises";
import { createServer } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const fixtureSrc = join(root, "fixtures/consumer-next");
const dashboardSrc = join(root, "templates/dashboard");

function getFreePort() {
	return new Promise((resolve, reject) => {
		const server = createServer();
		server.unref();
		server.on("error", reject);
		server.listen(0, "127.0.0.1", () => {
			const address = server.address();
			if (!address || typeof address === "string") {
				server.close(() => reject(new Error("Could not allocate a TCP port.")));
				return;
			}
			const { port } = address;
			server.close((err) => (err ? reject(err) : resolve(port)));
		});
	});
}

async function waitForServer(url, child, getStderr, timeoutMs = 30000) {
	const deadline = Date.now() + timeoutMs;
	let lastError;
	while (Date.now() < deadline) {
		if (child.exitCode !== null) {
			throw new Error(`Next.js server exited early with code ${child.exitCode}.\n${getStderr()}`);
		}
		try {
			const response = await fetch(url);
			if (response.ok) return response;
			lastError = new Error(`Unexpected status ${response.status} from ${url}`);
		} catch (error) {
			lastError = error;
		}
		await new Promise((resolve) => setTimeout(resolve, 200));
	}
	throw new Error(
		`Timed out waiting for Next.js server at ${url}: ${lastError?.message ?? "unknown"}\n${getStderr()}`,
	);
}

async function getExpectedComponentNames(workdir) {
	try {
		return JSON.parse(
			execFileSync(
				process.execPath,
				[
					"--input-type=module",
					"--eval",
					'const { getRegisteredComponents } = await import("@tensquads/ui/openui"); console.log(JSON.stringify(getRegisteredComponents().map(({ name }) => name).sort()));',
				],
				{ cwd: workdir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
			),
		);
	} catch {
		const componentsDir = join(root, "packages/ui/src/react");
		const names = [];
		for (const entry of await readdir(componentsDir, { withFileTypes: true })) {
			if (!entry.isDirectory()) continue;
			const files = await readdir(join(componentsDir, entry.name));
			if (files.includes(`${entry.name}.openui.ts`)) names.push(entry.name);
		}
		return names.sort();
	}
}

const evidence = "~/.no-mistakes/evidence/01M9F6F4VXD17PQEX1P56NG2FD";
const workdir = await mkdtemp(join(root, ".test-next-"));
let serverProcess = null;

try {
	await cp(fixtureSrc, workdir, { recursive: true });
	const dashboardDest = join(workdir, "app/dashboard");
	await mkdir(dashboardDest, { recursive: true });
	await cp(join(dashboardSrc, "Dashboard.tsx"), join(dashboardDest, "Dashboard.tsx"));
	await cp(join(dashboardSrc, "dashboard.css"), join(dashboardDest, "dashboard.css"));
	await cp(join(root, "templates/onboarding"), join(workdir, "app/onboarding"), {
		recursive: true,
		filter: (source) => !/\.test\.tsx?$/.test(source),
	});

	const packOutput = execFileSync("npm", ["pack", "--json", "--pack-destination", workdir], {
		cwd: root,
		encoding: "utf8",
	});
	const [{ filename }] = JSON.parse(packOutput);
	const tarball = join(workdir, filename);

	const installEnv = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
	execFileSync("npm", ["install", "--no-audit", "--no-fund"], {
		cwd: workdir,
		env: installEnv,
		stdio: "inherit",
	});
	execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", tarball], {
		cwd: workdir,
		env: installEnv,
		stdio: "inherit",
	});

	const expectedComponentNames = await getExpectedComponentNames(workdir);
	if (expectedComponentNames.length === 0) throw new Error("No expected OpenUI components found.");

	const cliBin = join(workdir, "node_modules/.bin/tensquads-ui");
	execFileSync(cliBin, ["copy-portraits", "public/squadmates/portraits"], {
		cwd: workdir,
		env: installEnv,
		stdio: "inherit",
	});
	const portraits = (await readdir(join(workdir, "public/squadmates/portraits"))).filter((f) => f.endsWith(".webp"));
	if (portraits.length !== 52) {
		throw new Error(`Expected 52 copied portrait files, found ${portraits.length}.`);
	}

	for (const stage of ["market", "website", "menu"]) {
        await mkdir(join(workdir, `app/qa-${stage}`), { recursive: true });
        await writeFile(join(workdir, `app/qa-${stage}/page.tsx`), `import { OnboardingDemo } from "../onboarding/OnboardingDemo"; export default function Page() { return <OnboardingDemo locale="en" initialStage="${stage}" />; }`);
    }
    await mkdir(join(workdir, "app/qa-render"), { recursive: true });
    await writeFile(join(workdir, "app/qa-render/page.tsx"), `'use client'; import { TensquadsRenderer } from "@tensquads/ui/openui"; export default function Page() { return <TensquadsRenderer locale="ar" stream={'root = Badge("جاهز", "success")'} />; }`);
    const nextBin = join(workdir, "node_modules/.bin/next");
	execFileSync(nextBin, ["build"], {
		cwd: workdir,
		env: installEnv,
		stdio: "inherit",
	});

	const port = await getFreePort();
	const baseUrl = `http://127.0.0.1:${port}`;
	let stderr = "";
	serverProcess = spawn(nextBin, ["start", "-H", "127.0.0.1", "-p", String(port)], {
		cwd: workdir,
		env: installEnv,
		stdio: ["ignore", "pipe", "pipe"],
	});
	serverProcess.stderr?.on("data", (chunk) => {
		stderr += chunk.toString();
	});

	const pageResponse = await waitForServer(`${baseUrl}/`, serverProcess, () => stderr);
	const html = await pageResponse.text();
await writeFile(join(evidence, "server-rendered.html"), html);

	if (!html.includes('dir="rtl"')) {
		throw new Error('Server HTML is missing dir="rtl".');
	}
	if (!html.includes('lang="ar"') || !html.includes('data-theme="dark"')) {
		throw new Error('Server HTML is missing lang="ar" or data-theme="dark".');
	}
	if (!html.includes("tensquads.theme")) {
		throw new Error("Server HTML is missing themeInitScript.");
	}
	const portraitMatch = html.match(/<img\b[^>]*\bsrc="(\/squadmates\/portraits\/[^"]+\.webp)"/);
	if (!portraitMatch) {
		throw new Error("Server HTML is missing a portrait <img> with a /squadmates/portraits/ URL.");
	}
	const portraitResponse = await fetch(`${baseUrl}${portraitMatch[1]}`);
	if (!portraitResponse.ok) {
		throw new Error(`Portrait asset ${portraitMatch[1]} returned status ${portraitResponse.status}.`);
	}
	const portraitBytes = await portraitResponse.arrayBuffer();
	if (portraitBytes.byteLength === 0) {
		throw new Error(`Portrait asset ${portraitMatch[1]} was empty.`);
	}
	if (!html.includes("نظرة عامة على المتجر")) {
		throw new Error("Server HTML is missing the Arabic Dashboard heading (نظرة عامة على المتجر).");
	}
	if (!html.includes('data-onboarding-stage="menu"')) {
		throw new Error("Server HTML is missing the copied onboarding menu.");
	}

	for (const slot of ["distribution", "stat-tile", "workflow-card"]) {
		if (!html.includes(`data-slot="${slot}"`)) {
			throw new Error(`Server HTML is missing the directly rendered ${slot} component.`);
		}
	}
	for (const label of ["طلبات مكتملة", "إحصاء من الخادم", "سير عمل من الخادم"]) {
		if (!html.includes(label)) {
			throw new Error(`Server HTML is missing the direct component label: ${label}.`);
		}
	}

	const chatResponse = await fetch(`${baseUrl}/api/chat`, {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({
			locale: "ar",
			turns: [{ role: "user", content: "ما الحالة الآن؟" }],
		}),
	});
	if (!chatResponse.ok) {
		const errorBody = await chatResponse.text();
		throw new Error(`/api/chat returned status ${chatResponse.status}: ${errorBody}`);
	}
	const reportedNames = JSON.parse(chatResponse.headers.get("x-openui-components") ?? "null");
	if (!Array.isArray(reportedNames) || reportedNames.some((name) => typeof name !== "string")) {
		throw new Error("Route handler did not report OpenUI component names.");
	}
	reportedNames.sort();
	if (JSON.stringify(reportedNames) !== JSON.stringify(expectedComponentNames)) {
		const missing = expectedComponentNames.filter((name) => !reportedNames.includes(name));
		const extra = reportedNames.filter((name) => !expectedComponentNames.includes(name));
		throw new Error(
			`Route handler component names differ. Missing: ${missing.join(", ") || "none"}. Extra: ${extra.join(", ") || "none"}. Expected ${expectedComponentNames.length}, received ${reportedNames.length}.`,
		);
	}
	const streamText = await chatResponse.text();
await writeFile(join(evidence, "route-response.json"), JSON.stringify({status: chatResponse.status, componentNames: reportedNames, stream: streamText}, null, 2));
	if (!streamText.includes('root = Badge("جاهز", "success")')) {
		throw new Error(`Unexpected /api/chat stream output: ${streamText}`);
	}

	console.log(
		`Next.js App Router proof passed (RTL/dark SSR Dashboard, ${portraits.length} portraits, ${reportedNames.length} OpenUI components in route handler).`,
	);
    await writeFile(join(evidence, "running-url.txt"), baseUrl);
    console.log(`LIVE_BROWSER_URL=${baseUrl}`);
    while (true) {
        try { await access(join(root, ".local-next-test/done")); break; } catch {}
        await new Promise(resolve => setTimeout(resolve, 300));
    }
} finally {
	if (serverProcess && serverProcess.exitCode === null) {
		serverProcess.kill("SIGTERM");
		await new Promise((resolve) => {
			const timer = setTimeout(() => {
				serverProcess?.kill("SIGKILL");
				resolve();
			}, 5000);
			serverProcess?.once("exit", () => {
				clearTimeout(timer);
				resolve();
			});
		});
	}
	await rm(workdir, { recursive: true, force: true });
}
