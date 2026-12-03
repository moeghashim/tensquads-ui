import { defineConfig, devices } from "@playwright/test";

const baseURL = `http://127.0.0.1:${process.env.PREVIEW_PORT ?? "5173"}`;
const webServerCommand =
	process.env.PREVIEW_PREBUILT === "1"
		? "pnpm --filter @tensquads/preview run preview"
		: "pnpm run build:preview && pnpm --filter @tensquads/preview run preview";

function resolveWorkers(): number | undefined {
	const raw = process.env.PLAYWRIGHT_WORKERS?.trim();
	if (raw) {
		const parsed = Number(raw);
		if (!Number.isInteger(parsed) || parsed < 1) {
			throw new Error(`Invalid PLAYWRIGHT_WORKERS value: ${raw}`);
		}
		return parsed;
	}
	return process.env.CI ? 4 : undefined;
}

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	workers: resolveWorkers(),
	reporter: [["html"], ["json", { outputFile: "test-results/playwright-report.json" }]],
	use: {
		baseURL,
		...devices["Desktop Chrome"],
		browserName: "chromium",
		locale: "en-US",
		colorScheme: "light",
		launchOptions: {
			args: ["--disable-lcd-text", "--font-render-hinting=none"],
		},
	},
	webServer: {
		command: webServerCommand,
		url: baseURL,
		reuseExistingServer: false,
		timeout: 120_000,
	},
});
