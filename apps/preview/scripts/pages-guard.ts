import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

/**
 * Wrangler runs `build.command` of the built config before `deploy` and `versions upload`, so a
 * build without its rendered pages cannot go out. The source config cannot hold the command: the
 * Cloudflare plugin does not copy it to the built config.
 */
export function pagesGuard(): Plugin {
	const script = fileURLToPath(new URL("./render-pages.ts", import.meta.url));
	return {
		name: "pages-guard",
		enforce: "post",
		generateBundle: {
			order: "post",
			handler(_, bundle) {
				const output = bundle["wrangler.json"];
				if (this.environment.name !== "ssr" || output?.type !== "asset") return;
				const config = JSON.parse(String(output.source));
				// `wrangler dev` watches `watch_dir`. It must not hold the files that Wrangler itself writes.
				const watched = dirname(script);
				config.build = { command: `"${process.execPath}" "${script}" --check`, watch_dir: watched };
				output.source = JSON.stringify(config);
			},
		},
	};
}
