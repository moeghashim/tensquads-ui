import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { agentDocs } from "./scripts/agent-docs";
import { designStatic } from "./scripts/design-static";
import { pagesGuard } from "./scripts/pages-guard";
import { buildCommit } from "./src/build-commit";

const uiSource = fileURLToPath(new URL("../../packages/ui/src/", import.meta.url));

export default defineConfig({
	define: { __BUILD_COMMIT__: JSON.stringify(buildCommit) },
	plugins: [
		agentDocs(),
		designStatic(),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tanstackStart(),
		viteReact(),
		pagesGuard(),
	],
	css: {
		lightningcss: {
			// Features.DirSelector: language-based lowering breaks explicit dir overrides.
			exclude: 4,
		},
	},
	resolve: {
		alias: [
			{ find: "@tensquads/ui/layer.css", replacement: `${uiSource}styles/layer.css` },
			{ find: "@tensquads/ui/fonts.css", replacement: `${uiSource}fonts.css` },
			{ find: "@tensquads/ui/tokens.css", replacement: `${uiSource}tokens/tokens.css` },
			{ find: "@tensquads/ui/styles.css", replacement: `${uiSource}styles/styles.css` },
			{ find: "@tensquads/ui/base.css", replacement: `${uiSource}styles/base.css` },
			{ find: /^@tensquads\/ui\/(.+)$/, replacement: `${uiSource}$1` },
		],
	},
});
