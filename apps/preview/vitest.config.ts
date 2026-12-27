import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const uiSource = fileURLToPath(new URL("../../packages/ui/src/", import.meta.url));

export default defineConfig({
	resolve: {
		alias: [
			{ find: "@tensquads/ui/react", replacement: `${uiSource}react/index.ts` },
			{ find: "@tensquads/ui/openui/server/anthropic", replacement: `${uiSource}openui/server/anthropic.ts` },
			{ find: "@tensquads/ui/openui/server", replacement: `${uiSource}openui/server/index.ts` },
			{ find: "@tensquads/ui/icons", replacement: `${uiSource}icons/index.ts` },
			{ find: "@tensquads/ui/schemas", replacement: `${uiSource}schemas/index.ts` },
			{ find: "@tensquads/ui/squadmates", replacement: `${uiSource}squadmates/index.ts` },
		],
	},
	test: {
		setupFiles: [`${uiSource}test-setup.ts`],
		include: ["src/**/*.test.{ts,tsx}", "../../templates/onboarding/**/*.test.{ts,tsx}"],
	},
});
