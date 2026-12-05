//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/modal-attribute.js
function modalAttribute(attribute) {
	if (attribute === null) return;
	if (attribute === "false") return false;
	if (attribute === "pointer" || attribute === "trap-focus") return attribute;
	return true;
}
function pointerModalAttribute(attribute) {
	if (attribute === null) return;
	if (attribute === "false") return false;
	if (attribute === "pointer") return "pointer";
	return true;
}
//#endregion
export { pointerModalAttribute as n, modalAttribute as t };

//# sourceMappingURL=modal-attribute-CA5lRzFv.js.map