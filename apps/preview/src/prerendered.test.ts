import { expect, test } from "vitest";
import { pageFile, prerenderedPage, untrackedRedirect } from "./prerendered";

const file = (address: string) => pageFile(new URL(address, "https://gallery.test"));
const pages = ["/", "/components"];

/** The static files of a build, with one page in them. */
async function assetsWith(address: string) {
	const known = await file(address);
	const asked: string[] = [];
	return {
		asked,
		fetch: async (url: URL) => {
			asked.push(url.pathname);
			return url.pathname === known
				? new Response("<html>one</html>", { headers: { "Content-Type": "application/octet-stream", ETag: "x" } })
				: new Response("Not found", { status: 404 });
		},
	};
}

const answer = async (address: string, assets: Awaited<ReturnType<typeof assetsWith>>, method = "GET") =>
	prerenderedPage(new Request(`https://gallery.test${address}`, { method }), pages, assets);

test("each language and theme has its own folder", async () => {
	expect(await file("/components")).toMatch(/^\/__pages\/en-system\/[0-9a-f]{32}\.page$/);
	expect(await file("/components?locale=ar&theme=dark")).toMatch(/^\/__pages\/ar-dark\//);
});

test("addresses that differ only in default values and order give one file", async () => {
	const plain = await file("/components");
	expect(await file("/components?locale=en&dir=ltr&theme=system")).toBe(plain);
	expect(await file("/components?locale=ar&dir=rtl")).toBe(await file("/components?locale=ar"));
	expect(await file("/components?frame=true&example=a")).toBe(await file("/components?example=a&frame=true"));
	const siteSearch = encodeURIComponent('{"locale":"en","dir":"ltr"}');
	expect(await file(`/components?frame=true&siteSearch=${siteSearch}`)).toBe(await file("/components?frame=true"));
});

test("other parameters change the file", async () => {
	expect(await file("/components?group=data")).not.toBe(await file("/components"));
	expect(await file("/components?utm_source=a")).not.toBe(await file("/components"));
});

test("a value that the gallery does not make has no file", async () => {
	for (const query of ["dir=rtl", "locale=fr", "theme=blue", "locale=ar&dir=ltr", "locale=en&locale=ar"]) {
		expect(await file(`/components?${query}`)).toBeUndefined();
	}
});

test("a page with a file has the headers of a rendered page", async () => {
	const assets = await assetsWith("/components");
	const response = await answer("/components?locale=en", assets);
	expect(response?.status).toBe(200);
	expect([...(response?.headers ?? [])]).toEqual([
		["content-type", "text/html; charset=utf-8"],
		["vary", "Accept"],
	]);
	expect(await response?.text()).toBe("<html>one</html>");
	const head = await answer("/components", assets, "HEAD");
	expect(head?.status).toBe(200);
	expect(head?.body).toBeNull();
});

test("the Worker renders an address without a file", async () => {
	const assets = await assetsWith("/components");
	expect(await answer("/components?q=a", assets)).toBeUndefined();
	expect(await answer("/components?dir=rtl", assets)).toBeUndefined();
	expect(await prerenderedPage(new Request("https://gallery.test/components"), pages, undefined)).toBeUndefined();
});

test("an address that is not a page reads no file", async () => {
	const assets = await assetsWith("/components");
	expect(await answer("/__pages/manifest.json", assets)).toBeUndefined();
	expect(await answer("/components/", assets)).toBeUndefined();
	expect(assets.asked).toEqual([]);
});

const redirect = (address: string) => untrackedRedirect(new Request(`https://gallery.test${address}`), pages);

test("a tracked address redirects to the same address without the tracking parameters", () => {
	const names = ["utm_source", "utm_x", "fbclid", "gclid", "msclkid", "igshid", "mc_cid", "mc_eid", "ref_src"];
	for (const name of names) {
		const response = redirect(`/components?${name}=1`);
		expect(response?.status).toBe(302);
		expect([...(response?.headers ?? [])]).toEqual([
			["location", "/components"],
			["vary", "Accept"],
		]);
	}
	expect(redirect("/?gclid=1")?.headers.get("Location")).toBe("/");
});

test("the other parameters keep their spelling and order", () => {
	const location = redirect("/components?q=a%20b&utm_source=x&locale=ar&fbclid=1&x=1&x=2")?.headers.get("Location");
	expect(location).toBe("/components?q=a%20b&locale=ar&x=1&x=2");
	expect(redirect(location ?? "")).toBeUndefined();
});

test("no redirect for a clean address or for a path that is not a page", () => {
	for (const address of [
		"/components",
		"/components?locale=ar",
		"/components?utm=1&ref=2",
		// The router already redirects a trailing slash without a render.
		"/components/?utm_source=x",
		"/nope?utm_source=x",
		"//evil.test/?utm_source=x",
		"//evil.test?utm_source=x",
	]) {
		expect(redirect(address), address).toBeUndefined();
	}
});
