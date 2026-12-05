//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/sides.js
function physicalSide(side, rtl = false) {
	if (side === "start") return rtl ? "right" : "left";
	if (side === "end") return rtl ? "left" : "right";
	return side;
}
var opposite = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
};
//#endregion
export { physicalSide as n, opposite as t };

//# sourceMappingURL=sides-DlmWvVt8.js.map