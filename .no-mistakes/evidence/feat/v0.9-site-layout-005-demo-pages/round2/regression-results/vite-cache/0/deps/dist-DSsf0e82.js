import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
//#region node_modules/.pnpm/@openuidev+devtools@0.3.1_@openuidev+observability@0.0.4_@openuidev+react-lang@1.1.1_re_20b4c1424b81605c1cd9fdcd6cfb9fa4/node_modules/@openuidev/devtools/dist/index.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** Major (`0`), minor (`0.1`), or exact (`0.1.0`). */
var VERSION_RE = /^\d+(\.\d+){0,2}$/;
/**
* Normalize a CDN version pin. Returns `"latest"` when omitted/empty.
* Returns `null` when the string is present but not a major/minor/exact pin.
*/
function normalizeCdnVersion(version) {
	const trimmed = version?.trim();
	if (!trimmed) return "latest";
	return VERSION_RE.test(trimmed) ? trimmed : null;
}
/**
* jsDelivr URL for the browser bundle.
* Omit `version` → `@latest`. Otherwise major (`"0"`), minor (`"0.1"`),
* or exact (`"0.1.0"`) npm tags.
*/
var ALIAS_CACHE_MS = 300 * 1e3;
function browserBundleUrl(version) {
	const tag = normalizeCdnVersion(version);
	if (tag === null) return null;
	const url = `https://cdn.jsdelivr.net/npm/@openuidev/devtools@${tag}/dist/devtools.browser.js`;
	if (/^\d+\.\d+\.\d+$/.test(tag)) return url;
	return `${url}?t=${Math.floor(Date.now() / ALIAS_CACHE_MS)}`;
}
/**
* Fetches the CDN browser bundle and mounts it with the host's React /
* ReactDOM / react-lang. Used by `<OpenUIDevtools />` and by react-lang's
* auto-mount (with `version: "0"`).
*/
function mountOpenUIDevtoolsFromCdn(opts = {}) {
	const { version, enabled, ...widgetProps } = opts;
	if (!(enabled ?? (typeof process === "undefined" || true)) || typeof document === "undefined") return () => {};
	const url = browserBundleUrl(version);
	if (url === null) {
		console.warn(`[@openuidev/devtools] invalid version "${version?.trim()}" — use a major ("0"), minor ("0.1"), or exact ("0.1.0") pin. Widget not mounted.`);
		return () => {};
	}
	let cancelled = false;
	let unmount = () => {
		cancelled = true;
	};
	Promise.all([
		import(
			/* webpackIgnore: true */
			/* @vite-ignore */
			url
),
		import("./react.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)),
		import("./react-dom.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)),
		import("./react-dom_client.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1))
	]).then(([devtools, react, reactDom, reactDomClient]) => {
		if (cancelled) return;
		const attach = () => {
			if (cancelled) return;
			unmount = devtools.mountOpenUIDevtools({
				React: react,
				ReactDOM: reactDom,
				ReactDOMClient: reactDomClient,
				loadReactLang: () => import("./@openuidev_react-lang.js"),
				props: {
					...widgetProps,
					enabled
				}
			});
		};
		if (document.body) attach();
		else document.addEventListener("DOMContentLoaded", attach, { once: true });
	}).catch(() => {});
	return () => unmount();
}
/**
* Development-only OpenUI Inspect / Debug widget.
*
* The npm package is a thin host wrapper: in development it fetches the CDN
* browser build and mounts it with this app's React, ReactDOM, and react-lang.
* All props (`theme`, `position`, `maxEvents`, …) are forwarded into that
* widget. Pass `version` to pin the CDN tag (`"0"`, `"0.1"`, `"0.1.0"`);
* omit it for `@latest`.
*
* Renders nothing itself — the widget attaches to `document.body`.
*/
function OpenUIDevtools(props) {
	const { enabled, position, maxEvents, errorsOnly, autoOpenOnError, theme, version, __autoMounted } = props;
	(0, import_react.useEffect)(() => {
		return mountOpenUIDevtoolsFromCdn({
			enabled,
			position,
			maxEvents,
			errorsOnly,
			autoOpenOnError,
			theme,
			version,
			__autoMounted
		});
	}, [
		enabled,
		position,
		maxEvents,
		errorsOnly,
		autoOpenOnError,
		theme,
		version,
		__autoMounted
	]);
	return null;
}
//#endregion
export { OpenUIDevtools };

//# sourceMappingURL=dist-DSsf0e82.js.map