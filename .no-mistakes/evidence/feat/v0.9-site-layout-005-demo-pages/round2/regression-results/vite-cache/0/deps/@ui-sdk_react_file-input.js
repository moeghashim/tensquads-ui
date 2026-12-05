"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { m as createDetails, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { E as sameValue } from "./part-hGjkjwsP.js";
import { n as on } from "./events-BafrhMsG.js";
import { r as isRTL } from "./env-j5_44IuU.js";
import { n as createChange, t as changeSource } from "./input-source-D3YsUL8V.js";
import { a as radioStep, r as moveIndex } from "./collection-H8lk_zh3.js";
import { t as announce } from "./announce-XPcak99P.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { O as writingFromScript, T as keepsValueOnReset, d as hiddenInputStyle, p as isDisabled, r as bindInternals, t as associate, u as formInternals, x as valueMissingMessage } from "./form-Bamgn5O7.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { f as usePart, n as createParts, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { t as Connected } from "./popup-B9--O7Gu.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/forms/files.js
function parseAccept(accept) {
	if (!accept) return [];
	return (typeof accept === "string" ? accept.split(",") : accept).map((token) => token.trim().toLowerCase()).filter(Boolean);
}
var isExtension = (token) => token.startsWith(".");
var isAny = (token) => token === "*" || token === "*/*";
var essence = (type) => type.split(";")[0].trim().toLowerCase();
function matchesType(type, token) {
	if (isAny(token)) return true;
	if (!type) return false;
	if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
	return type === token;
}
function acceptsFile(file, tokens) {
	if (!tokens.length) return true;
	const name = file.name.toLowerCase();
	const type = essence(file.type);
	return tokens.some((token) => isExtension(token) ? name.endsWith(token) : matchesType(type, token));
}
var extensionTypes = {
	".pdf": ["application/pdf"],
	".png": ["image/png"],
	".jpg": ["image/jpeg"],
	".jpeg": ["image/jpeg"],
	".gif": ["image/gif"],
	".webp": ["image/webp"],
	".svg": ["image/svg+xml"],
	".txt": ["text/plain"],
	".md": ["text/markdown", "text/x-markdown"],
	".csv": ["text/csv", "application/vnd.ms-excel"],
	".json": ["application/json"],
	".zip": ["application/zip", "application/x-zip-compressed"],
	".mp4": ["video/mp4"],
	".mp3": ["audio/mpeg"]
};
function acceptsType(type, tokens) {
	if (!tokens.length) return true;
	const mime = essence(type);
	if (!mime) return;
	if (tokens.some((token) => isExtension(token) ? extensionTypes[token]?.includes(mime) : matchesType(mime, token))) return true;
	return tokens.some((token) => isExtension(token) && !extensionTypes[token]) ? void 0 : false;
}
function fileLimit(rules) {
	if (rules.multiple === false) return Math.min(1, rules.maxFiles ?? 1);
	return rules.maxFiles ?? Infinity;
}
function validateFiles(files, rules) {
	const tokens = parseAccept(rules.accept);
	const limit = fileLimit(rules);
	const accepted = [];
	const rejected = [];
	for (const file of files) {
		const reasons = [];
		if (!acceptsFile(file, tokens)) reasons.push("file-type");
		if (rules.maxSize !== void 0 && file.size > rules.maxSize) reasons.push("file-too-large");
		if (rules.minSize !== void 0 && file.size < rules.minSize) reasons.push("file-too-small");
		const custom = reasons.length ? void 0 : rules.validate?.(file, { accepted });
		if (custom) reasons.push(custom);
		if (!reasons.length && accepted.length >= limit) reasons.push("too-many-files");
		if (reasons.length) rejected.push({
			file,
			reasons
		});
		else accepted.push(file);
	}
	return {
		accepted,
		rejected
	};
}
function dragStatus(types, rules) {
	if (types.length > fileLimit(rules)) return "reject";
	const tokens = parseAccept(rules.accept);
	return types.some((type) => acceptsType(type, tokens) === false) ? "reject" : "accept";
}
var sizeUnits = [
	"byte",
	"kilobyte",
	"megabyte",
	"gigabyte",
	"terabyte"
];
function formatFileSize(bytes, locale) {
	let value = bytes;
	let unit = 0;
	while (Math.round(value) >= 1e3 && unit < sizeUnits.length - 1) {
		value /= 1e3;
		unit++;
	}
	return new Intl.NumberFormat(locale, {
		style: "unit",
		unit: sizeUnits[unit],
		unitDisplay: unit ? "short" : "long",
		maximumFractionDigits: value < 10 && unit > 0 ? 1 : 0
	}).format(value);
}
var paths = /* @__PURE__ */ new WeakMap();
function setRelativePath(file, path) {
	paths.set(file, path);
}
function relativePath(file) {
	return paths.get(file) || file.webkitRelativePath || file.name;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/file-input/file-input-api.js
var noFiles = [];
var noRejections = [];
function settings(options) {
	const accept = parseAccept(options.accept).join(",");
	return {
		disabled: !!options.disabled,
		required: !!options.required,
		name: options.name,
		form: options.form,
		accept: accept || void 0,
		multiple: !!options.multiple || !!options.directory,
		directory: !!options.directory,
		capture: options.capture || void 0
	};
}
var fileKeys = /* @__PURE__ */ new WeakMap();
var fileCount = 0;
function fileKey(file) {
	let key = fileKeys.get(file);
	if (!key) fileKeys.set(file, key = `file-${++fileCount}`);
	return key;
}
function setInputFiles(input, files) {
	const current = Array.from(input.files ?? []);
	if (current.length === files.length && current.every((file, index) => file === files[index])) return;
	if (typeof DataTransfer !== "function") return;
	const transfer = new DataTransfer();
	for (const file of files) transfer.items.add(file);
	input.files = transfer.files;
}
var noFile = () => new File([], "", { type: "application/octet-stream" });
var plural = (count) => `${count} ${count === 1 ? "file" : "files"}`;
function describeChange(details) {
	if (details.reason === "reset") return null;
	const parts = [];
	if (details.added.length) parts.push(`${plural(details.added.length)} accepted.`);
	if (details.rejected.length) parts.push(`${plural(details.rejected.length)} rejected.`);
	if (details.removed.length && !details.added.length) parts.push(details.removed.length === 1 ? `${details.removed[0].name} removed.` : `${plural(details.removed.length)} removed.`);
	return parts.length ? parts.join(" ") : null;
}
function fileInputApiBody(context) {
	const { id, store, options, element } = context;
	const change = createChange(context);
	const rules = () => {
		const { accept, maxFiles, maxSize, minSize, validate } = options();
		const { multiple, value } = store.get();
		return {
			accept,
			multiple,
			maxFiles: maxFiles !== void 0 && multiple ? Math.max(0, maxFiles - value.length) : maxFiles,
			maxSize,
			minSize,
			validate
		};
	};
	const keepsFiles = () => {
		const { associated, name, required } = store.get();
		return !associated && (!!name || required);
	};
	const input = () => element("input");
	const formElement = () => {
		const root = element("root");
		return formInternals(root) ? root : input();
	};
	let echoing = false;
	function echoChange() {
		const el = formElement();
		if (el && writingFromScript(el)) return;
		queueMicrotask(() => {
			if (!el?.isConnected) return;
			echoing = true;
			el.dispatchEvent(new Event("input", {
				bubbles: true,
				composed: true
			}));
			el.dispatchEvent(new Event("change", { bubbles: true }));
			echoing = false;
		});
	}
	function writeInput() {
		const el = input();
		if (!el) return;
		if (keepsFiles()) setInputFiles(el, store.get().value);
		else el.value = "";
	}
	function commit(next, reason, event, { added = noFiles, removed = noFiles, rejected = noRejections } = {}) {
		const summary = {
			reason,
			added: [...added],
			removed: [...removed],
			rejected: [...rejected]
		};
		const differs = !sameValue(store.get().value, next);
		const changed = differs && change("value", [...next], {
			event,
			...summary
		});
		if (rejected.length) options().onReject?.(summary.rejected, createDetails({
			reason,
			event
		}, changeSource(reason, event), false));
		writeInput();
		if (differs && !changed) return false;
		if (changed && reason !== "picker" && reason !== "reset") echoChange();
		const { announcement } = options();
		const message = announcement ? announcement(summary) : describeChange(summary);
		if (message) announce(message);
		return changed;
	}
	function receive(files, reason, event) {
		const state = store.get();
		if (isDisabled(state)) return false;
		const { accepted, rejected } = validateFiles(files, rules());
		if (!state.multiple && !accepted.length) return commit(state.value, reason, event, { rejected });
		const current = state.multiple ? state.value : noFiles;
		const added = accepted.filter((file) => !current.includes(file));
		const removed = state.multiple ? noFiles : state.value.filter((file) => !added.includes(file));
		return commit([...current, ...added], reason, event, {
			added,
			removed,
			rejected
		});
	}
	function remove(file, reason = "imperative", event) {
		const state = store.get();
		if (isDisabled(state) || !state.value.includes(file)) return false;
		return commit(state.value.filter((item) => item !== file), reason, event, { removed: [file] });
	}
	function replace(files, reason, event) {
		const { value } = store.get();
		return commit(files, reason, event, {
			added: files.filter((file) => !value.includes(file)),
			removed: value.filter((file) => !files.includes(file))
		});
	}
	const items = () => elements(context, "item");
	function removeItem(file, event) {
		const list = items();
		const index = list.findIndex(({ props }) => props.file === file);
		const hadFocus = list[index]?.el.contains(list[index].el.ownerDocument.activeElement);
		const neighbour = list[index + 1] ?? list[index - 1];
		if (!remove(file, "remove-press", event) || !hadFocus) return;
		const moveFocus = () => {
			if (store.get().value.includes(file)) return;
			if (neighbour?.el.isConnected) neighbour.el.focus();
			else element("trigger")?.focus();
		};
		if (options().value === void 0) moveFocus();
		else queueMicrotask(moveFocus);
	}
	function itemKeydown(event, el, file) {
		if (event.target !== el || event.altKey || event.ctrlKey || event.metaKey) return;
		if (event.key === "Backspace" || event.key === "Delete") {
			event.preventDefault();
			return removeItem(file, event);
		}
		const list = items().map((item) => item.el);
		const step = radioStep(event.key, isRTL(el)) ?? (event.key === "Home" ? "first" : event.key === "End" ? "last" : void 0);
		if (step === void 0) return;
		const target = list[moveIndex(list.indexOf(el), step, list.length, false)];
		if (!target) return;
		event.preventDefault();
		target.focus();
	}
	const api = {
		getValue: () => store.get().value,
		setValue: (files, { reason = "imperative", event } = {}) => replace(files, reason, event),
		addFiles(files, { reason = "imperative", event } = {}) {
			return receive(Array.from(files), reason, event);
		},
		removeFile: (file, { reason = "imperative", event } = {}) => remove(file, reason, event),
		clear: ({ reason = "imperative", event } = {}) => api.setValue([], {
			reason,
			event
		}),
		open() {
			if (isDisabled(store.get())) return false;
			const el = input();
			if (!el) return false;
			el.click();
			return true;
		},
		focus: () => element("trigger")?.focus(),
		isDragging: () => Object.keys(store.get().drags).length > 0,
		internal: {
			keyOf: (value) => value && typeof value === "object" ? fileKey(value) : String(value),
			receive,
			removeItem,
			itemKeydown,
			setActiveItem(key) {
				if (store.get().activeItem !== key) store.set({ activeItem: key });
			},
			setDrag(key, status) {
				const { [key]: current, ...rest } = store.get().drags;
				if (current === (status ?? void 0)) return;
				store.set({ drags: status ? {
					...rest,
					[key]: status
				} : rest });
			},
			rules,
			dropzoneProps(key) {
				return context.props("dropzone", key) ?? {};
			},
			reset() {
				if (!keepsValueOnReset(options().value, options().defaultValue)) replace(store.get().initial, "reset");
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			bindInput(el) {
				writeInput();
				let written = store.get();
				const cleanups = [
					on(el, "change", (event) => {
						if (!echoing) receive(Array.from(el.files ?? []), "picker", event);
					}),
					store.subscribe(() => {
						const state = store.get();
						if (state.value === written.value && state.name === written.name && state.required === written.required) return;
						written = state;
						writeInput();
					}),
					associate(el, {
						reset: api.internal.reset,
						disabled: api.internal.setFormDisabled,
						focus: api.focus,
						write: () => {}
					})
				];
				return () => cleanups.forEach((cleanup) => cleanup());
			},
			bindRoot(el) {
				if (!formInternals(el)) return () => {};
				store.set({ associated: true });
				return bindInternals(el, {
					value: () => {
						const { name, value } = store.get();
						if (!name) return null;
						const data = new FormData();
						for (const file of value.length ? value : [noFile()]) data.append(name, file);
						return data;
					},
					state: () => "",
					restore: () => {},
					valueMissing: () => store.get().required && !store.get().value.length,
					message: () => valueMissingMessage("file"),
					anchor: () => element("trigger"),
					focus: api.focus,
					reset: api.internal.reset,
					disabled: api.internal.setFormDisabled,
					subscribe: store.subscribe
				});
			}
		}
	};
	return api;
}
var fileInputApi = fileInputApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/file-input/file-drop.js
var pageDrag = false;
function carriesFiles(event) {
	const data = event.dataTransfer;
	if (pageDrag || !data) return false;
	const types = Array.from(data.types ?? []);
	return types.includes("Files") || types.includes("application/x-moz-file") || Array.from(data.items ?? []).some((item) => item.kind === "file");
}
function draggedTypes(dataTransfer) {
	if (!dataTransfer?.items) return [];
	return Array.from(dataTransfer.items).filter((item) => item.kind === "file").map((item) => item.type);
}
function pastedFiles(event) {
	const data = event.clipboardData;
	if (!data) return [];
	const files = Array.from(data.files ?? []);
	if (files.length) return files;
	return Array.from(data.items ?? []).filter((item) => item.kind === "file").map((item) => item.getAsFile()).filter((file) => !!file);
}
var systemFiles = /* @__PURE__ */ new Set([
	".DS_Store",
	"Thumbs.db",
	"desktop.ini"
]);
var folderFileLimit = 1e3;
async function readEntries(entries, limit = folderFileLimit) {
	const files = [];
	const visit = async (entry) => {
		if (files.length >= limit) return;
		if (entry.isFile && entry.file) {
			if (systemFiles.has(entry.fullPath.split("/").pop())) return;
			const file = await new Promise((resolve, reject) => entry.file(resolve, reject));
			setRelativePath(file, entry.fullPath.replace(/^\//, ""));
			files.push(file);
			return;
		}
		const reader = entry.isDirectory ? entry.createReader?.() : void 0;
		if (!reader) return;
		for (;;) {
			const batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
			if (!batch.length || files.length >= limit) return;
			for (const child of batch) await visit(child);
		}
	};
	for (const entry of entries) await visit(entry).catch(() => {});
	return files;
}
function droppedFiles(dataTransfer) {
	const items = Array.from(dataTransfer.items ?? []).filter((item) => item.kind === "file");
	const entries = items.map((item) => item.webkitGetAsEntry?.() ?? null);
	if (!entries.some((entry) => entry?.isDirectory)) return Array.from(dataTransfer.files);
	const loose = items.flatMap((item, index) => entries[index] ? [] : [item.getAsFile()]);
	return readEntries(entries.filter((entry) => !!entry)).then((files) => [...loose.filter((file) => !!file), ...files]);
}
var claimed = /* @__PURE__ */ new WeakSet();
function claim(event) {
	claimed.add(event);
}
function isClaimed(event) {
	return claimed.has(event);
}
function isFileInput(target) {
	return target instanceof HTMLInputElement && target.type === "file";
}
var guards = 0;
var releaseGuard;
function guardFileDrops() {
	if (typeof window === "undefined") return () => {};
	if (guards++ === 0) {
		const onDragStart = () => pageDrag = true;
		const onDragEnd = () => pageDrag = false;
		const onDragOver = (event) => {
			if (isClaimed(event) || !carriesFiles(event) || isFileInput(event.target)) return;
			event.preventDefault();
			if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
		};
		const onDrop = (event) => {
			if (isClaimed(event) || !carriesFiles(event) || isFileInput(event.target)) return;
			event.preventDefault();
		};
		window.addEventListener("dragstart", onDragStart, true);
		window.addEventListener("dragend", onDragEnd, true);
		window.addEventListener("dragover", onDragOver);
		window.addEventListener("drop", onDrop);
		releaseGuard = () => {
			window.removeEventListener("dragstart", onDragStart, true);
			window.removeEventListener("dragend", onDragEnd, true);
			window.removeEventListener("dragover", onDragOver);
			window.removeEventListener("drop", onDrop);
			pageDrag = false;
		};
	}
	let released = false;
	return () => {
		if (released) return;
		released = true;
		if (--guards === 0) releaseGuard?.();
	};
}
function createDragTracker(onChange) {
	const entered = /* @__PURE__ */ new Set();
	return {
		enter(event) {
			if (event.target) entered.add(event.target);
			if (entered.size === 1) onChange(true);
		},
		leave(event) {
			if (!event.target || !entered.delete(event.target)) return;
			for (const node of entered) if (node instanceof Node && !node.isConnected) entered.delete(node);
			if (!entered.size) onChange(false);
		},
		reset() {
			if (!entered.size) return;
			entered.clear();
			onChange(false);
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/file-input/file-input-dropzone.js
var zoneOf = (node) => node instanceof Element ? node.closest("[data-slot=\"file-input-dropzone\"]") : null;
function resolvePasteTarget(target, doc) {
	if (typeof target === "function") return target();
	if (typeof target === "string" && target !== "document") return doc.querySelector(target);
	return target;
}
function bindDropzone(el, { key, store, api, props }) {
	const targetsDocument = () => props().target === "document";
	const disabled = () => isDisabled(store.get());
	function take(files, event) {
		if (Array.isArray(files)) api.internal.receive(files, "drop", event);
		else files.then((read) => api.internal.receive(read, "drop", event));
	}
	function onPaste(event) {
		if (disabled() || isClaimed(event)) return;
		const files = pastedFiles(event);
		if (!files.length) return;
		claim(event);
		event.preventDefault();
		api.internal.receive(files, "paste", event);
	}
	function trackDrags(target, active) {
		let status = "accept";
		const tracker = createDragTracker((over) => api.internal.setDrag(key, over && !disabled() ? status : null));
		return [
			on(target, "dragenter", (event) => {
				if (!active() || !carriesFiles(event)) return;
				status = dragStatus(draggedTypes(event.dataTransfer), api.internal.rules());
				tracker.enter(event);
			}),
			on(target, "dragleave", (event) => tracker.leave(event)),
			on(target, "dragover", (event) => {
				if (!active() || !carriesFiles(event) || isClaimed(event) || isFileInput(event.target)) return;
				claim(event);
				event.preventDefault();
				if (event.dataTransfer) event.dataTransfer.dropEffect = disabled() ? "none" : "copy";
			}),
			on(window, "drop", () => tracker.reset(), { capture: true })
		];
	}
	const cleanups = [
		guardFileDrops(),
		...trackDrags(el, () => !targetsDocument()),
		...trackDrags(window, targetsDocument),
		on(el, "drop", (event) => {
			if (targetsDocument() || !event.dataTransfer || !carriesFiles(event) || zoneOf(event.target) !== el) return;
			claim(event);
			event.preventDefault();
			event.stopImmediatePropagation();
			if (!disabled()) take(droppedFiles(event.dataTransfer), event);
		}, { capture: true }),
		on(window, "drop", (event) => {
			if (!targetsDocument() || !event.dataTransfer || !carriesFiles(event)) return;
			if (isClaimed(event) || isFileInput(event.target)) return;
			claim(event);
			event.preventDefault();
			if (!disabled()) take(droppedFiles(event.dataTransfer), event);
		}),
		on(el, "paste", onPaste),
		on(el.ownerDocument, "paste", (event) => {
			const target = resolvePasteTarget(props().pasteTarget, el.ownerDocument);
			if (target === "document" || target instanceof Node && target.contains(event.target)) onPaste(event);
		}, { capture: true }),
		() => api.internal.setDrag(key, null)
	];
	return () => cleanups.forEach((cleanup) => cleanup());
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/file-input/file-input.js
function createFileInputController() {
	return createController();
}
function captureAttribute(attribute) {
	if (attribute === null) return;
	if (attribute === "" || attribute === "true") return true;
	return attribute === "false" ? false : attribute;
}
function rootState(state) {
	return {
		value: state.value,
		disabled: isDisabled(state),
		required: state.required,
		dragging: Object.keys(state.drags).length > 0
	};
}
function dropzoneState(state, key) {
	const status = state.drags[key];
	return {
		dragging: !!status,
		dragAccept: status === "accept",
		dragReject: status === "reject",
		disabled: isDisabled(state)
	};
}
var formAttrs = (state) => ({
	"data-disabled": isDisabled(state) ? "" : void 0,
	"data-required": state.required ? "" : void 0
});
function isActiveItem(state, key) {
	const active = state.activeItem;
	if (active && state.value.some((file) => fileKey(file) === active)) return active === key;
	return state.value.length > 0 && fileKey(state.value[0]) === key;
}
var fileInput = /* @__PURE__ */ definePrimitive({
	name: "file-input",
	options: {
		accept: "string",
		maxFiles: "number",
		maxSize: "number",
		minSize: "number",
		validate: "value",
		value: "value",
		defaultValue: "value",
		onValueChange: "callback",
		onReject: "callback",
		multiple: "boolean",
		directory: "boolean",
		capture: captureAttribute,
		name: "string",
		form: "string",
		required: "boolean",
		disabled: "boolean",
		announcement: "value",
		controller: "value"
	},
	state: (options) => {
		const value = options.value ?? options.defaultValue ?? [];
		return {
			...settings(options),
			value,
			initial: options.defaultValue ?? value,
			formDisabled: false,
			associated: false,
			drags: {},
			activeItem: null
		};
	},
	sync: (options) => ({
		...settings(options),
		...options.defaultValue === void 0 ? {} : { initial: options.defaultValue },
		...options.value === void 0 ? {} : { value: options.value }
	}),
	api: fileInputApi,
	slots: (slot) => ({
		root: slot({
			state: rootState,
			attrs: (state) => ({
				...formAttrs(state),
				"data-dragging": Object.keys(state.drags).length ? "" : void 0
			}),
			bind: (el, { api }) => api.internal.bindRoot(el)
		}),
		input: slot({
			attrs: (state) => ({
				type: "file",
				accept: state.accept,
				multiple: state.multiple ? "" : void 0,
				webkitdirectory: state.directory ? "" : void 0,
				capture: state.capture === true ? "" : state.capture,
				name: state.associated ? void 0 : state.name,
				form: state.associated ? void 0 : state.form,
				required: state.required && !state.associated ? "" : void 0,
				disabled: state.disabled ? "" : void 0,
				"aria-hidden": "true",
				tabindex: "-1",
				style: hiddenInputStyle
			}),
			bind: (el, { api }) => api.internal.bindInput(el)
		}),
		trigger: slot({
			state: rootState,
			attrs: (state) => ({
				type: "button",
				disabled: isDisabled(state) ? "" : void 0,
				...formAttrs(state)
			}),
			press: ({ api }) => {
				api.open();
			}
		}),
		dropzone: slot({
			props: {
				target: "string",
				pasteTarget: (attribute) => attribute,
				id: "id"
			},
			state: (state, { key }) => dropzoneState(state, key),
			attrs: (state, { key }) => {
				const { dragging, dragAccept, dragReject, disabled } = dropzoneState(state, key);
				return {
					"data-dragging": dragging ? "" : void 0,
					"data-drag-accept": dragAccept ? "" : void 0,
					"data-drag-reject": dragReject ? "" : void 0,
					"data-disabled": disabled ? "" : void 0
				};
			},
			bind: (el, { key, store, api }) => bindDropzone(el, {
				key,
				store,
				api,
				props: () => api.internal.dropzoneProps(key)
			})
		}),
		list: slot({
			role: "list",
			state: rootState,
			attrs: formAttrs
		}),
		item: slot({
			role: "listitem",
			focus: "roving",
			keys: [
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"Home",
				"End",
				"Backspace",
				"Delete"
			],
			props: {
				file: "value",
				value: "string"
			},
			state: (state, { props }) => ({
				file: props.file,
				index: state.value.indexOf(props.file),
				disabled: isDisabled(state)
			}),
			attrs: (state, { key }) => ({
				tabindex: isActiveItem(state, key) ? "0" : "-1",
				"data-disabled": isDisabled(state) ? "" : void 0
			}),
			on: {
				keydown: (event, { api, el, props }) => el && api.internal.itemKeydown(event, el, props.file),
				focusin: (_, { api, key }) => api.internal.setActiveItem(key)
			}
		}),
		"item-remove": slot({
			props: {
				file: {
					kind: "value",
					from: "item"
				},
				value: {
					kind: "string",
					from: "item"
				}
			},
			state: (state) => ({ disabled: isDisabled(state) }),
			attrs: (state, { props }) => ({
				type: "button",
				tabindex: "-1",
				"aria-label": `Remove ${props.file.name}`,
				disabled: isDisabled(state) ? "" : void 0,
				"data-disabled": isDisabled(state) ? "" : void 0
			}),
			press: ({ api, props }, event) => api.internal.removeItem(props.file, event)
		})
	}),
	agent: {
		actions: [
			"setValue",
			"addFiles",
			"removeFile",
			"clear",
			"open"
		],
		items: (api) => api.getValue().map((file) => ({
			value: fileKey(file),
			label: file.name
		}))
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/file-input.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(fileInput, {
	trigger: "button",
	dropzone: "div"
});
var FileContext = import_react.createContext(null);
function useItemFile(part, own) {
	const listed = import_react.useContext(FileContext);
	const file = own ?? listed;
	if (!file) throw new Error(`${part} must be used inside <FileInputList>, or be given a file.`);
	return file;
}
function FileInput({ value, defaultValue, onValueChange, onReject, accept, multiple, directory, capture, maxFiles, maxSize, minSize, validate, name, form, required, disabled, announcement, controller, debug, children, ...props }) {
	const field = useFieldControl();
	const handle = usePrimitive(fileInput, {
		value,
		defaultValue,
		onValueChange,
		onReject,
		accept,
		multiple,
		directory,
		capture,
		maxFiles,
		maxSize,
		minSize,
		validate,
		name: name ?? field?.name,
		form,
		required,
		disabled: disabled || field?.disabled,
		announcement,
		controller,
		debug
	});
	useControllerEntry(controller, handle);
	const content = (current) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [typeof children === "function" ? children(current) : children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HiddenInput, {})] });
	return usePart(handle, "root", {}, {
		...props,
		children: content
	});
}
function HiddenInput() {
	return usePart(fileInput, "input", {}, {}, "input");
}
function FileInputTrigger({ controller, render, ...props }) {
	const unconnected = () => renderElement("button", {
		type: "button",
		...props
	}, render, unconnectedState);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connected, {
		primitive: fileInput,
		controller,
		fallback: unconnected,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriggerPart, {
			...props,
			render
		})
	});
}
var unconnectedState = {
	value: [],
	disabled: false,
	required: false,
	dragging: false
};
function TriggerPart({ render, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Trigger, {
		...props,
		render: controlRender(useFieldControl(), "button", render)
	});
}
var FileInputDropzone = parts.Dropzone;
function FileInputList({ children, ...props }) {
	const items = (state) => state.value.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileContext.Provider, {
		value: file,
		children
	}, fileKey(file)));
	return usePart(fileInput, "list", {}, {
		...props,
		children: items
	});
}
function FileInputItem({ file: own, ...props }) {
	const file = useItemFile("FileInputItem", own);
	const element = usePart(fileInput, "item", {
		file,
		value: fileKey(file)
	}, props);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileContext.Provider, {
		value: file,
		children: element
	});
}
function FileInputItemRemove({ file: own, ...props }) {
	const file = useItemFile("FileInputItemRemove", own);
	return usePart(fileInput, "item-remove", {
		file,
		value: fileKey(file)
	}, props, "button");
}
//#endregion
export { FileInput, FileInputDropzone, FileInputItem, FileInputItemRemove, FileInputList, FileInputTrigger, createFileInputController, formatFileSize, relativePath };

//# sourceMappingURL=@ui-sdk_react_file-input.js.map