//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/env.js
var isBrowser = typeof window !== "undefined" && typeof document !== "undefined";
function isIOS() {
	return isBrowser && (/iP(hone|ad|od)/.test(navigator.platform) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function isRTL(el) {
	return !!el && isBrowser && getComputedStyle(el).direction === "rtl";
}
//#endregion
export { isIOS as n, isRTL as r, isBrowser as t };

//# sourceMappingURL=env-j5_44IuU.js.map