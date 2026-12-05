import { _ as withSource, g as resolveSource, i as watchers, m as createDetails } from "./primitive-JJVGzFyN.js";
import { E as sameValue } from "./part-hGjkjwsP.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/option-names.js
var capitalized = (key) => `${key[0].toUpperCase()}${key.slice(1)}`;
var callbackName = (key, kind) => `on${capitalized(key)}${kind}`;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/change.js
function debug(context, key, value, reason, source) {}
function changeFrom(context, source) {
	const { store, options } = context;
	const requested = /* @__PURE__ */ new Map();
	const asked = /* @__PURE__ */ new Map();
	const changing = /* @__PURE__ */ new Map();
	context.onOptions((next, synced) => {
		if (!synced) return;
		let source2;
		for (const [key, entry] of requested) {
			if (!(key in synced)) continue;
			if (sameValue(synced[key], entry.value)) source2 = entry.source;
			requested.delete(key);
		}
		return source2;
	});
	return (key, value, details) => {
		if (changing.has(key) && sameValue(changing.get(key), value)) return false;
		const ask = (asked.get(key) ?? 0) + 1;
		asked.set(key, ask);
		const previous = store.get()[key];
		if (sameValue(previous, value)) return false;
		const { reason, event } = details;
		const callbackDetails = createDetails(details, details.source ?? source(reason, event));
		debug(context, key, value, reason, callbackDetails.source);
		const current = options();
		const isControlled = current[key] !== void 0;
		const outer = changing.has(key);
		const outerValue = changing.get(key);
		changing.set(key, value);
		try {
			withSource(callbackDetails.source, () => {
				const callback = current[callbackName(key, "Change")];
				if (typeof callback === "function") callback(value, callbackDetails);
				const askedInside = asked.get(key) !== ask;
				if (!callbackDetails.canceled && !isControlled && !askedInside) store.set({ [key]: value });
			});
		} finally {
			if (outer) changing.set(key, outerValue);
			else changing.delete(key);
		}
		if (callbackDetails.canceled) return false;
		watchers.change?.(context.id, key, value, callbackDetails, previous);
		if (isControlled) requested.set(key, {
			value,
			source: callbackDetails.source
		});
		return true;
	};
}
function log(context, key, value, details) {
	const source = details.source ?? resolveSource(details.reason);
	debug(context, key, value, details.reason, source);
}
//#endregion
export { log as n, callbackName as r, changeFrom as t };

//# sourceMappingURL=change-zA2AoK4W.js.map