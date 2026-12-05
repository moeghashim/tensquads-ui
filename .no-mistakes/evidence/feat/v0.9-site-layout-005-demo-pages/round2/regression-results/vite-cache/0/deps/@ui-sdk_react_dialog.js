"use client";
import "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { t as createPopupController } from "./popup-CnUmCOqH.js";
import { d as popupViewport } from "./popup-slots-BZrn7QIK.js";
import { i as dialogPreset } from "./popup-presets-DXJG_Jn7.js";
import { o as defineDialog, t as dialogParts } from "./dialog-parts-D8CWZIiV.js";
import { o as sheetViewport } from "./popup-B9--O7Gu.js";
import { t as modalAttribute } from "./modal-attribute-CA5lRzFv.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/dialog/dialog.js
function createDialogController() {
	return createPopupController();
}
var dialog = /* @__PURE__ */ defineDialog("dialog", false, {
	onOpenChange: "callback",
	onPayloadChange: "callback",
	modal: modalAttribute,
	closeOnOutsidePress: "boolean",
	presentation: "string",
	controller: "value"
}, {
	rules() {
		let sheet;
		return {
			preset: dialogPreset,
			bind: () => ({ onSheet: (next) => sheet = next }),
			onRefuse: () => sheet?.nudge()
		};
	},
	slots: (slot) => ({ viewport: popupViewport(slot) })
});
require_react();
var import_jsx_runtime = require_jsx_runtime();
var parts = dialogParts(dialog, "Dialog", sheetViewport);
var Dialog = parts.Root;
function DialogTrigger(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Trigger, { ...props });
}
var DialogBackdrop = parts.Backdrop;
var DialogContent = parts.Content;
var DialogTitle = parts.Title;
var DialogDescription = parts.Description;
var DialogClose = parts.Close;
var DialogShortcut = parts.Shortcut;
//#endregion
export { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogShortcut, DialogTitle, DialogTrigger, createDialogController };

//# sourceMappingURL=@ui-sdk_react_dialog.js.map