"use client";
import "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { a as createConfirm, i as createAlertDialogController, n as alertDialog, r as confirm, t as dialogParts } from "./dialog-parts-D8CWZIiV.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var alertParts = dialogParts(alertDialog, "AlertDialog");
function AlertDialog(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(alertParts.Root, { ...props });
}
function AlertDialogTrigger(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(alertParts.Trigger, { ...props });
}
var AlertDialogBackdrop = alertParts.Backdrop;
var AlertDialogContent = alertParts.Content;
var AlertDialogTitle = alertParts.Title;
var AlertDialogDescription = alertParts.Description;
var AlertDialogClose = alertParts.Close;
var AlertDialogShortcut = alertParts.Shortcut;
//#endregion
export { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogShortcut, AlertDialogTitle, AlertDialogTrigger, confirm, createAlertDialogController, createConfirm };

//# sourceMappingURL=@ui-sdk_react_alert-dialog.js.map