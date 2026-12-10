import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			"@tensquads/ui/icons": fileURLToPath(new URL("../../packages/ui/src/icons/index.ts", import.meta.url)),
			"@tensquads/ui/react": fileURLToPath(new URL("../../packages/ui/src/react/index.ts", import.meta.url)),
		},
	},
	test: {
		include: ["src/**/*.test.{ts,tsx}", "../../templates/onboarding/**/*.test.{ts,tsx}"],
	},
});
