import { n as on } from "./events-BafrhMsG.js";
import { D as writeValue, E as watchValue, w as afterReset } from "./form-Bamgn5O7.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/forms/text-field.js
var textFields = /* @__PURE__ */ new WeakMap();
var initialText = (options) => {
	const value = options.value ?? options.defaultValue ?? "";
	return {
		value,
		filled: value !== ""
	};
};
var syncText = (options) => options.value === void 0 ? {} : {
	value: options.value,
	filled: options.value !== ""
};
function textFieldApi({ store, options, element }, change, slot) {
	const control = () => element(slot);
	const isControlled = () => options().value !== void 0;
	let writing = false;
	const read = (value) => store.set({
		value,
		filled: value !== ""
	});
	function write(value, reason, event) {
		if (!change("value", value, {
			reason,
			event
		})) return false;
		if (!isControlled()) read(value);
		const el = control();
		if (!el || el.value === value) return true;
		writing = true;
		writeValue(el, value, { asUser: true });
		writing = false;
		return true;
	}
	function typed(el, event) {
		if (writing) return;
		const previous = store.get().value;
		const next = el.value;
		if (next === previous) return;
		if (change("value", next, {
			reason: "input-change",
			event
		})) {
			if (!isControlled()) read(next);
			return;
		}
		if (event.isComposing) return;
		const inserted = next.length - previous.length;
		const caret = Math.max(0, (el.selectionStart ?? next.length) - inserted);
		el.value = previous;
		el.setSelectionRange?.(caret, caret);
	}
	const api = {
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => write(value, reason, event),
		clear: ({ reason = "imperative", event } = {}) => write("", reason, event),
		focus: () => control()?.focus(),
		internal: {
			clearPress: (event) => write("", "clear-press", event),
			bind(el) {
				textFields.set(el, api);
				if (!isControlled()) {
					if (el.value === "" && el.defaultValue === "") writeValue(el, store.get().value);
					read(el.value);
				}
				const cleanups = [
					watchValue(el, (source) => {
						if (source === "write" && !isControlled()) read(el.value);
					}),
					on(el, "input", (event) => typed(el, event)),
					on(el, "compositionend", (event) => typed(el, event)),
					on(el.ownerDocument, "reset", (event) => {
						if (event.target !== el.form) return;
						afterReset(event, () => {
							const target = options().defaultValue ?? el.value;
							const show = (value) => {
								if (el.value !== value) el.value = value;
							};
							if (target === store.get().value) {
								show(target);
								return;
							}
							if (!change("value", target, { reason: "reset" })) show(store.get().value);
							else if (!isControlled()) {
								show(target);
								read(target);
							}
						});
					}, { capture: true })
				];
				return () => {
					textFields.delete(el);
					cleanups.forEach((cleanup) => cleanup());
				};
			}
		}
	};
	return api;
}
function focusFromSurroundings(event, container, field) {
	const target = event?.target;
	if (!(target instanceof Element) || !container || !field) return;
	const interactive = target.closest("button, a[href], input, textarea, select, label, [tabindex]");
	if (interactive && container.contains(interactive)) return;
	field.focus();
}
//#endregion
export { textFields as a, textFieldApi as i, initialText as n, syncText as r, focusFromSurroundings as t };

//# sourceMappingURL=text-field-DXUyJYNg.js.map