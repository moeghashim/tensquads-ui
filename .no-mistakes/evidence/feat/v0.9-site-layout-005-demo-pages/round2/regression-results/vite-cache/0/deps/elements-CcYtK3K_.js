import { r as inDocumentOrder } from "./order-BnqfyhtZ.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/elements.js
function elements(context, slot) {
	return inDocumentOrder([...context.parts()].filter((part) => part.slot === slot && !!part.el?.isConnected)).map(({ el, key, props }) => ({
		el,
		key,
		props
	}));
}
//#endregion
export { elements as t };

//# sourceMappingURL=elements-CcYtK3K_.js.map