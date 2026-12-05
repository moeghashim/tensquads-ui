//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/text/locale.js
function toLocale(tag) {
	try {
		return Intl.getCanonicalLocales(tag ? tag.split(/[.@]/)[0].replaceAll("_", "-") : [])[0];
	} catch {}
}
function userLocale() {
	if (typeof navigator === "undefined") return;
	return toLocale(navigator.languages?.[0] ?? navigator.language);
}
function pageLocale(el) {
	if (typeof document === "undefined") return;
	const lang = (el ?? document.documentElement).closest("[lang]")?.getAttribute("lang");
	return toLocale(lang) ?? userLocale();
}
function bindPageLocale(el, set) {
	const read = () => set(pageLocale(el) ?? null);
	if (el.isConnected) read();
	else queueMicrotask(read);
}
var localeOf = (state) => state.locale ?? state.pageLocale ?? "en-US";
//#endregion
export { userLocale as a, toLocale as i, localeOf as n, pageLocale as r, bindPageLocale as t };

//# sourceMappingURL=locale-DscsmXUk.js.map