declare module "cloudflare:workers" {
	export const env: {
		/** The static files of the build (`assets` in wrangler.jsonc). */
		readonly ASSETS?: { fetch(input: URL, init?: RequestInit): Promise<Response> };
	};
}
