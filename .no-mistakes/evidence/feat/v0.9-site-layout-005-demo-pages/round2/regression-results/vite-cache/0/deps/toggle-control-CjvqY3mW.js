import { t as checkedAttrs } from "./attrs-CvYLpGET.js";
import { T as keepsValueOnReset, c as dispatchChange, d as hiddenInputStyle, n as bindHiddenInput, p as isDisabled, r as bindInternals, u as formInternals, x as valueMissingMessage, y as submitImplicitly } from "./form-Bamgn5O7.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/forms/toggle-control.js
function checkedAttribute(attribute) {
	if (attribute === null) return;
	return attribute === "indeterminate" ? "indeterminate" : attribute !== "false";
}
function toggleState(options) {
	const checked = options.checked ?? options.defaultChecked ?? false;
	return {
		checked,
		initial: checked,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		value: options.value ?? "on",
		form: options.form,
		formDisabled: false
	};
}
function syncToggle(options) {
	return {
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		value: options.value ?? "on",
		form: options.form,
		...options.defaultChecked === void 0 ? {} : { initial: options.defaultChecked },
		...options.checked === void 0 ? {} : { checked: options.checked }
	};
}
function toggleControl({ store, element, options }, change, group) {
	const formElement = () => {
		const root = element("root");
		return formInternals(root) ? root : element("input");
	};
	const formOwner = () => {
		return formInternals(element("root"))?.form ?? element("input")?.form ?? group?.owner()?.formOwner();
	};
	function write(checked, details) {
		const owner = group?.owner();
		return group && owner ? group.write(owner, checked, details) : change("checked", checked, details);
	}
	function setState(checked, { reason = "imperative", event } = {}) {
		const state = store.get();
		if (isDisabled(state) || state.readOnly) return false;
		const done = write(checked, {
			reason,
			event
		});
		if (done && reason !== "restore") dispatchChange(formElement());
		return done;
	}
	return {
		getChecked: () => store.get().checked,
		setChecked: (checked, details) => setState(checked, details),
		toggle(details = {}) {
			return setState(store.get().checked !== true, details);
		},
		focus: () => element("root")?.focus(),
		form: formOwner,
		internal: {
			restore(saved) {
				write(saved === "indeterminate" ? "indeterminate" : saved === "true", { reason: "restore" });
			},
			reset() {
				if (group?.owner() || keepsValueOnReset(options().checked, options().defaultChecked)) return;
				change("checked", store.get().initial, { reason: "reset" });
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			root: () => element("root")
		}
	};
}
var isNativeButton = (el) => el instanceof HTMLButtonElement;
var switchState = (state) => ({
	checked: state.checked === true,
	disabled: isDisabled(state),
	readOnly: state.readOnly,
	required: state.required
});
var toggleDataAttrs = (state) => ({
	...checkedAttrs(state.checked),
	"data-disabled": isDisabled(state) ? "" : void 0,
	"data-readonly": state.readOnly ? "" : void 0,
	"data-required": state.required ? "" : void 0
});
function toggleSlots(role, slot, publicState) {
	return {
		root: slot({
			...role === "checkbox" ? { role: "checkbox" } : { role: "switch" },
			focus: "tab-stop",
			state: publicState,
			attrs: (state) => ({
				type: "button",
				"aria-checked": state.checked === "indeterminate" ? "mixed" : String(state.checked),
				"aria-readonly": state.readOnly ? "true" : void 0,
				"aria-required": state.required ? "true" : void 0,
				"aria-disabled": isDisabled(state) ? "true" : void 0,
				disabled: state.disabled ? "" : void 0,
				tabindex: isDisabled(state) ? void 0 : "0",
				...toggleDataAttrs(state)
			}),
			press: ({ api }, event) => {
				event?.preventDefault();
				api.toggle({
					reason: "press",
					event
				});
			},
			on: {
				keydown: (event, { api, el }) => {
					if (event.key === "Enter") {
						event.preventDefault();
						if (!event.repeat) submitImplicitly(api.form());
					} else if (event.key === " " && !isNativeButton(el)) event.preventDefault();
				},
				keyup: (event, { api, el }) => {
					if (event.key === " " && !isNativeButton(el)) api.toggle({
						reason: "press",
						event
					});
				}
			},
			bind: (el, { api, store }) => bindInternals(el, {
				value: () => store.get().checked === true && store.get().name !== void 0 ? store.get().value : null,
				state: () => String(store.get().checked),
				restore: api.internal.restore,
				valueMissing: () => store.get().required && store.get().checked !== true,
				message: () => valueMissingMessage("checkbox"),
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled,
				subscribe: store.subscribe
			})
		}),
		input: slot({
			attrs: (state) => ({
				type: "checkbox",
				name: state.name,
				value: state.value,
				form: state.form,
				checked: state.initial === true ? "" : void 0,
				required: state.required ? "" : void 0,
				disabled: state.disabled ? "" : void 0,
				"aria-hidden": "true",
				tabindex: "-1",
				style: hiddenInputStyle
			}),
			bind: (el, { api, store }) => bindHiddenInput(el, {
				checked: () => store.get().checked === true,
				indeterminate: () => store.get().checked === "indeterminate",
				subscribe: store.subscribe,
				focus: api.focus,
				control: api.internal.root,
				activate: (event) => api.toggle({
					reason: "press",
					event
				}),
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled
			})
		})
	};
}
//#endregion
export { toggleDataAttrs as a, toggleControl as i, switchState as n, toggleSlots as o, syncToggle as r, toggleState as s, checkedAttribute as t };

//# sourceMappingURL=toggle-control-CjvqY3mW.js.map