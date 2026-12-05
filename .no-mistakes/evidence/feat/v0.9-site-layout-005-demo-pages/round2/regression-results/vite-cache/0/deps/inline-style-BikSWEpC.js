//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/inline-style.js
function css(declarations) {
	let text = "";
	for (const property in declarations) {
		const value = declarations[property];
		if (value !== void 0) text += `${text ? ";" : ""}${property}:${value}`;
	}
	return text;
}
//#endregion
export { css as t };

//# sourceMappingURL=inline-style-BikSWEpC.js.map