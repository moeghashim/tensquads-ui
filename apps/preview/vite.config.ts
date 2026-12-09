import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { agentDocs } from "./scripts/agent-docs";
import { designStatic } from "./scripts/design-static";

const uiSource = fileURLToPath(new URL("../../packages/ui/src/", import.meta.url));

function squadmatePortraitsUrl(): Plugin {
	return {
		name: "squadmate-portraits-url",
		transform(code, id) {
			if (!id.endsWith("/squadmates/portraits.ts")) return null;
			const imports: string[] = [];
			const transformed = code.replace(
				/new URL\(("\.\/portraits\/[^"]+\.webp"),\s*import\.meta\.url\)\.href/g,
				(_, spec: string) => {
					const name = `__tsPortrait${imports.length}`;
					imports.push(`import ${name} from ${spec};`);
					return name;
				},
			);
			if (imports.length === 0) return null;
			return `${imports.join("\n")}\n${transformed}`;
		},
	};
}

export default defineConfig({
	plugins: [
		squadmatePortraitsUrl(),
		agentDocs(),
		designStatic(),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tanstackStart(),
		viteReact(),
	],
	css: {
		lightningcss: {
			// Features.DirSelector: language-based lowering breaks explicit dir overrides.
			exclude: 4,
		},
	},
	resolve: {
		alias: [
			{ find: "@tensquads/ui/fonts.css", replacement: `${uiSource}fonts.css` },
			{ find: "@tensquads/ui/tokens.css", replacement: `${uiSource}tokens/tokens.css` },
			{ find: "@tensquads/ui/styles.css", replacement: `${uiSource}styles/styles.css` },
			{ find: /^@tensquads\/ui\/(.+)$/, replacement: `${uiSource}$1` },
		],
	},
});
