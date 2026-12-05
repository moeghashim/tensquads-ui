//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/attrs.js
function openAttrs(open) {
	return {
		"data-open": open ? "" : void 0,
		"data-closed": open ? void 0 : ""
	};
}
function checkedAttrs(checked) {
	return {
		"data-checked": checked === true ? "" : void 0,
		"data-unchecked": checked === false ? "" : void 0,
		"data-indeterminate": checked === "indeterminate" ? "" : void 0
	};
}
function idPart(value) {
	return value.replace(/[\s%]/g, encodeURIComponent);
}
//#endregion
export { idPart as n, openAttrs as r, checkedAttrs as t };

//# sourceMappingURL=attrs-CvYLpGET.js.map