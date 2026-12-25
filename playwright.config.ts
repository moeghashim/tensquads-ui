import { defineConfig, devices } from "@playwright/test";

const baseURL = `http://127.0.0.1:${process.env.PREVIEW_PORT ?? "5173"}`;
// Concurrent previews need independent inspector sockets and local Worker state.
const preview = `pnpm --filter @tensquads/preview run preview --inspector-port 0 --persist-to ../../test-results/worker-${process.pid}`;
const webServerCommand = process.env.PREVIEW_PREBUILT === "1" ? preview : `pnpm run build:preview && ${preview}`;

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	reporter: [
		["html", { open: "never" }],
		["json", { outputFile: "test-results/playwright-report.json" }],
	],
	use: {
		baseURL,
		...devices["Desktop Chrome"],
		browserName: "chromium",
		locale: "en-US",
		colorScheme: "light",
		launchOptions: {
			// No test asks an outside map server. A spec that needs streets answers these requests itself.
			args: [
				"--disable-lcd-text",
				"--font-render-hinting=none",
				"--host-resolver-rules=MAP tiles.openfreemap.org ~NOTFOUND",
			],
		},
	},
	webServer: {
		command: webServerCommand,
		url: baseURL,
		reuseExistingServer: false,
		timeout: 120_000,
	},
});
