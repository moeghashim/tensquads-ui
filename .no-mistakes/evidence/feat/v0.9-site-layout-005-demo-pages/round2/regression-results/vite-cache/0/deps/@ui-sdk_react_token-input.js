"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { n as renderVersion, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { V as measured } from "./part-hGjkjwsP.js";
import { l as writeStyle, t as isComposing } from "./events-BafrhMsG.js";
import { r as isRTL } from "./env-j5_44IuU.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { l as isApple } from "./platform-FRsfSue4.js";
import { t as announce } from "./announce-XPcak99P.js";
import { r as textDiff, t as createUndoStack } from "./undo-stack-DeeSJEpn.js";
import { r as live } from "./live-xs5RnzQz.js";
import { T as keepsValueOnReset, a as bindValueInput, d as hiddenInputStyle, p as isDisabled, r as bindInternals, x as valueMissingMessage } from "./form-Bamgn5O7.js";
import { n as pressKeepsFocus } from "./press-keeps-focus-BtpEHnbt.js";
import { f as usePart, p as usePrimitive, t as HandleScope, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { t as require_react_dom } from "./react-dom.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/token-input/token-input-model.js
var TOKEN_CHAR = "￼";
var lastId = 0;
var nextId = () => `t${++lastId}`;
var reserveId = (id) => {
	if (/^t\d{1,15}$/.test(id)) lastId = Math.max(lastId, Number(id.slice(1)));
};
var isToken = (segment) => typeof segment === "object" && segment !== null;
function normalizeValue(value) {
	for (const segment of value) if (isToken(segment) && segment.id) reserveId(segment.id);
	const ids = /* @__PURE__ */ new Set();
	const result = [];
	for (const segment of value) {
		if (isToken(segment)) {
			const token = segment.id && !ids.has(segment.id) ? segment : {
				...segment,
				id: nextId()
			};
			ids.add(token.id);
			result.push(token);
			continue;
		}
		if (!segment) continue;
		const last = result.length - 1;
		if (typeof result[last] === "string") result[last] += segment;
		else result.push(segment);
	}
	return result;
}
function valueLength(value) {
	let length = 0;
	for (const segment of value) length += isToken(segment) ? 1 : segment.length;
	return length;
}
function offsetText(value) {
	return value.map((segment) => isToken(segment) ? TOKEN_CHAR : segment).join("");
}
function sliceValue(value, start, end = Infinity) {
	const result = [];
	let at = 0;
	for (const segment of value) {
		const length = isToken(segment) ? 1 : segment.length;
		const from = Math.max(start - at, 0);
		const to = Math.min(end - at, length);
		if (from < to) result.push(isToken(segment) ? segment : segment.slice(from, to));
		at += length;
		if (at >= end) break;
	}
	return result;
}
function replaceRange(value, range, content) {
	return normalizeValue([
		...sliceValue(value, 0, range.start),
		...content,
		...sliceValue(value, range.end)
	]);
}
function tokenAt(value, offset) {
	const segment = sliceValue(value, offset, offset + 1)[0];
	return isToken(segment) ? segment : void 0;
}
var tokensOf = (value) => value.filter(isToken);
function removedTokens(before, after) {
	const kept = new Set(tokensOf(after).map((token) => token.id));
	return tokensOf(before).filter((token) => !kept.has(token.id));
}
function sameValue(a, b) {
	if (a.length !== b.length) return false;
	return a.every((segment, index) => {
		const other = b[index];
		if (!isToken(segment) || !isToken(other)) return segment === other;
		return segment.id === other.id && segment.type === other.type && segment.value === other.value && segment.label === other.label && segment.status === other.status && segment.data === other.data;
	});
}
function wordBoundary(value, offset, direction) {
	const text = offsetText(value);
	let at = offset;
	const charAt = (index) => text[direction < 0 ? index - 1 : index];
	const inside = (index) => direction < 0 ? index > 0 : index < text.length;
	if (charAt(at) === TOKEN_CHAR) return at + direction;
	while (inside(at) && /\s/.test(charAt(at)) && charAt(at) !== "\n") at += direction;
	if (charAt(at) === TOKEN_CHAR && at !== offset) return at;
	while (inside(at) && !/\s/.test(charAt(at)) && charAt(at) !== TOKEN_CHAR) at += direction;
	return at === offset && inside(at) ? at + direction : at;
}
function lineBoundary(value, offset, direction) {
	const text = offsetText(value);
	if (direction < 0) {
		const start = text.lastIndexOf("\n", offset - 1) + 1;
		return start === offset && offset > 0 ? offset - 1 : start;
	}
	const end = text.indexOf("\n", offset);
	return end === -1 ? text.length : end === offset ? offset + 1 : end;
}
var escapeIn = (text, special) => text.replace(special, (char) => `\\${char}`);
var unescape = (text) => text.replace(/\\([\s\S])/g, "$1");
var linkPattern = /\[@((?:\\[\s\S]|[^\\\]])*)\]\(([\w-]+):((?:\\[\s\S]|[^\\()])*)\)/y;
function trailingSlashes(text) {
	let end = text.length;
	while (end > 0 && text[end - 1] === "\\") end--;
	return text.slice(end);
}
var defaultCodec = {
	format: (token) => `[@${escapeIn(token.label, /[\\[\]]/g)}](${token.type}:${escapeIn(token.value, /[\\()]/g)})`,
	escape(text, next) {
		const parts = text.split("[@");
		const last = parts.pop();
		return parts.map((part) => `${part}${trailingSlashes(part)}\\[@`).join("") + last + (next ? trailingSlashes(last) : "");
	},
	parse(text) {
		const value = [];
		let plain = "";
		let index = 0;
		while (index < text.length) {
			const bracket = text.indexOf("[@", index);
			if (bracket === -1) break;
			let slashes = 0;
			while (bracket - slashes - 1 >= index && text[bracket - slashes - 1] === "\\") slashes++;
			plain += text.slice(index, bracket - slashes) + "\\".repeat(Math.floor(slashes / 2));
			if (slashes % 2) {
				plain += "[@";
				index = bracket + 2;
				continue;
			}
			linkPattern.lastIndex = bracket;
			const link = linkPattern.exec(text);
			if (!link) {
				plain += "[@";
				index = bracket + 2;
				continue;
			}
			value.push(plain, {
				type: link[2],
				value: unescape(link[3]),
				label: unescape(link[1])
			});
			plain = "";
			index = linkPattern.lastIndex;
		}
		value.push(plain + text.slice(index));
		return normalizeValue(value);
	}
};
function toText(value, codec = defaultCodec) {
	return value.map((segment, index) => {
		if (isToken(segment)) return codec.format(segment);
		const next = value[index + 1];
		return codec.escape ? codec.escape(segment, isToken(next) ? next : void 0) : segment;
	}).join("");
}
function toLabel(value) {
	return value.map((segment) => isToken(segment) ? segment.label : segment).join("");
}
function fromText(text, codec = defaultCodec) {
	return codec.parse(text);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/token-input/token-input-view.js
var ANCHOR = "​";
var visuallyHidden = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
var HOST = "data-token-id";
var SERVER_INDEX = "data-token-index";
var SENTINEL_ATTRIBUTE = "data-ui-sentinel";
var SENTINEL = /* @__PURE__ */ Symbol("sentinel");
function layout(value) {
	const nodes = [];
	value.forEach((segment, index) => {
		if (isToken(segment)) {
			const last3 = nodes.length - 1;
			if (typeof nodes[last3] === "string") nodes[last3] += ANCHOR;
			else nodes.push(ANCHOR);
			nodes.push(segment, ANCHOR);
			return;
		}
		const last2 = nodes.length - 1;
		if (index > 0 && typeof nodes[last2] === "string") nodes[last2] += segment;
		else nodes.push(segment);
	});
	const last = value.at(-1);
	if (isToken(last) || typeof last === "string" && last.endsWith("\n")) nodes.push(SENTINEL);
	return nodes;
}
var isHost = (node) => node?.nodeType === Node.ELEMENT_NODE && node.hasAttribute(HOST);
var isSentinel = (node) => node?.nodeType === Node.ELEMENT_NODE && node.hasAttribute(SENTINEL_ATTRIBUTE);
var realLength = (text) => text.replaceAll(ANCHOR, "").length;
function createTokenView(el, { describe, customContent, onHosts }) {
	const doc = el.ownerDocument;
	const hosts = /* @__PURE__ */ new Map();
	let hostCount = 0;
	function hostFor(token) {
		let entry = hosts.get(token.id);
		if (!entry) {
			const host2 = doc.createElement("span");
			host2.setAttribute(HOST, token.id);
			host2.setAttribute("contenteditable", "false");
			host2.setAttribute("spellcheck", "false");
			host2.setAttribute("data-slot", "token-input-host");
			const content = doc.createElement("span");
			const label = doc.createElement("span");
			label.style.cssText = visuallyHidden;
			label.setAttribute("data-slot", "token-input-token-label");
			host2.append(content, label);
			entry = {
				host: host2,
				content,
				label,
				labelText: doc.createTextNode(""),
				token
			};
			hosts.set(token.id, entry);
		}
		entry.token = token;
		const description = ` ${describe(token)}`;
		if (entry.label.textContent !== description) entry.label.textContent = description;
		showLabel(entry);
		host(entry.host, token);
		return entry.host;
	}
	function showLabel({ content, labelText, token }) {
		if (customContent()) return labelText.remove();
		if (labelText.data !== token.label) labelText.data = token.label;
		if (labelText.parentNode !== content) content.prepend(labelText);
	}
	function host(element, token) {
		element.setAttribute("data-token-type", token.type);
		for (const status of ["pending", "unresolved"]) if (token.status === status) element.setAttribute(`data-${status}`, "");
		else element.removeAttribute(`data-${status}`);
	}
	function render(value) {
		const wanted = layout(value);
		const used = /* @__PURE__ */ new Set();
		let cursor = el.firstChild;
		for (const item of wanted) {
			if (item === SENTINEL) {
				if (isSentinel(cursor)) cursor = cursor.nextSibling;
				else el.insertBefore(doc.createElement("br"), cursor).setAttribute(SENTINEL_ATTRIBUTE, "");
				continue;
			}
			if (typeof item === "string") {
				if (cursor?.nodeType === Node.TEXT_NODE) {
					if (cursor.data !== item) cursor.data = item;
					cursor = cursor.nextSibling;
				} else el.insertBefore(doc.createTextNode(item), cursor);
				continue;
			}
			const element = hostFor(item);
			used.add(item.id);
			if (cursor === element) cursor = cursor.nextSibling;
			else el.insertBefore(element, cursor);
		}
		while (cursor) {
			const next = cursor.nextSibling;
			cursor.remove();
			cursor = next;
		}
		let changed = false;
		for (const [id, entry] of hosts) if (!used.has(id)) {
			entry.host.remove();
			hosts.delete(id);
			changed = true;
		}
		if (changed || used.size !== hostCount) {
			hostCount = used.size;
			onHosts();
		}
	}
	function read(rendered = []) {
		const value = [];
		const walk = (parent, nested) => {
			parent.childNodes.forEach((node, index) => {
				if (node.nodeType === Node.TEXT_NODE) {
					value.push(node.data.replaceAll(ANCHOR, ""));
					return;
				}
				if (node.nodeType !== Node.ELEMENT_NODE) return;
				if (isHost(node)) {
					const entry = hosts.get(node.getAttribute(HOST));
					if (entry && entry.host === node && node.isConnected) value.push(entry.token);
					return;
				}
				if (isSentinel(node)) return;
				if (node.matches("[data-slot=\"token-input-host\"]")) {
					const token = rendered[Number(node.getAttribute(SERVER_INDEX))];
					token && value.push(token);
					return;
				}
				const name = node.localName;
				if (name === "br") {
					value.push("\n");
					return;
				}
				const block = name === "div" || name === "p";
				if (block && (index > 0 || nested)) value.push("\n");
				walk(node, nested || block);
			});
		};
		walk(el, false);
		return value;
	}
	function hostOf(node) {
		const host2 = (node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement)?.closest(`[${HOST}]`);
		return host2 && el.contains(host2) ? host2 : null;
	}
	function startOf(node) {
		let total = 0;
		for (let current = node; current && current !== el; current = current.parentNode) for (let sibling = current.previousSibling; sibling; sibling = sibling.previousSibling) total += lengthOf(sibling);
		return total;
	}
	function offsetOf(node, offset, after = false) {
		const host2 = hostOf(node);
		if (host2) return startOf(host2) + (after || host2 === node && offset > 0 ? 1 : 0);
		if (node.nodeType === Node.TEXT_NODE) return startOf(node) + realLength(node.data.slice(0, offset));
		let total = node === el ? 0 : startOf(node);
		for (let index = 0; index < offset && index < node.childNodes.length; index++) total += lengthOf(node.childNodes[index]);
		return total;
	}
	function lengthOf(node) {
		if (node.nodeType === Node.TEXT_NODE) return realLength(node.data);
		if (isHost(node)) return 1;
		if (isSentinel(node)) return 0;
		if (node.localName === "br") return 1;
		let total = 0;
		node.childNodes.forEach((child) => total += lengthOf(child));
		return total;
	}
	function pointAt(offset) {
		let remaining = offset;
		for (const child of el.childNodes) if (child.nodeType === Node.TEXT_NODE) {
			const data = child.data;
			const length = realLength(data);
			if (remaining <= length) {
				let index = data.startsWith(ANCHOR) && data.length > 1 ? 1 : 0;
				for (let counted = 0; counted < remaining; index++) if (data[index] !== ANCHOR) counted++;
				return [child, index];
			}
			remaining -= length;
		} else remaining -= lengthOf(child);
		return [el, el.childNodes.length - (isSentinel(el.lastChild) ? 1 : 0)];
	}
	function selection() {
		const selected = doc.getSelection();
		if (!selected || !selected.rangeCount || !el.contains(selected.anchorNode)) return null;
		const range = selected.getRangeAt(0);
		const start = offsetOf(range.startContainer, range.startOffset);
		const end = offsetOf(range.endContainer, range.endOffset, !range.collapsed);
		return {
			start: Math.min(start, end),
			end: Math.max(start, end)
		};
	}
	function select({ start, end }) {
		const selected = doc.getSelection();
		if (!selected) return;
		const [startNode, startOffset] = pointAt(start);
		const [endNode, endOffset] = start === end ? [startNode, startOffset] : pointAt(end);
		const current = selected.rangeCount ? selected.getRangeAt(0) : null;
		if (current && current.startContainer === startNode && current.startOffset === startOffset && current.endContainer === endNode && current.endOffset === endOffset) return;
		selected.setBaseAndExtent(startNode, startOffset, endNode, endOffset);
	}
	function rectAt(offset) {
		if (!el.isConnected) return null;
		const [node, index] = pointAt(offset);
		const range = doc.createRange();
		range.setStart(node, index);
		range.collapse(true);
		const rect = range.getBoundingClientRect();
		if (rect.height) return {
			x: rect.x,
			y: rect.y,
			width: 0,
			height: rect.height
		};
		if (node.nodeType === Node.TEXT_NODE && index > 0) {
			range.setStart(node, index - 1);
			range.setEnd(node, index);
			const before = range.getBoundingClientRect();
			if (before.height) return {
				x: before.right,
				y: before.y,
				width: 0,
				height: before.height
			};
		}
		const previous = node.nodeType === Node.TEXT_NODE ? node.previousSibling : node.childNodes[index - 1];
		if (isHost(previous)) {
			const box2 = previous.getBoundingClientRect();
			return {
				x: box2.right,
				y: box2.y,
				width: 0,
				height: box2.height
			};
		}
		const box = el.getBoundingClientRect();
		const style = getComputedStyle(el);
		return {
			x: box.x + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth),
			y: box.y + parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth),
			width: 0,
			height: parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
		};
	}
	function typedBeforeBind(value) {
		const server = doc.createElement("template");
		server.innerHTML = renderStaticHtml(value, describe);
		if (!el.firstChild || el.querySelector(`[${HOST}]`) || el.innerHTML === server.innerHTML) return;
		return read(value.filter(isToken));
	}
	return {
		render,
		read: () => read(),
		typedBeforeBind,
		selection,
		select,
		rectAt,
		offsetAt: (node, offset) => offsetOf(node, offset),
		inHost: (node) => !!hostOf(node),
		hosts: () => [...hosts].map(([id, { token, content }]) => ({
			id,
			token,
			host: content
		})),
		hostElement: (id) => hosts.get(id)?.host,
		showLabels: () => hosts.forEach(showLabel),
		destroy() {
			hosts.clear();
			onHosts();
		}
	};
}
function renderStaticHtml(value, describe) {
	const escape = (text) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
	let tokens = 0;
	return layout(value).map((item) => {
		if (item === SENTINEL) return `<br ${SENTINEL_ATTRIBUTE}="">`;
		if (typeof item === "string") return escape(item);
		return `<span contenteditable="false" spellcheck="false" data-slot="token-input-host" ${SERVER_INDEX}="${tokens++}" data-token-type="${escape(item.type)}"><span>${escape(item.label)}</span><span data-slot="token-input-token-label" style="${visuallyHidden}"> ${escape(describe(item))}</span></span>`;
	}).join("");
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/token-input/token-input-editing.js
var escapeHtml = (text) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
var unescapeHtml = (text) => text.replace(/&(#\d+|quot|amp|lt|gt);/g, (_, code) => code[0] === "#" ? String.fromCharCode(Number(code.slice(1))) : {
	quot: "\"",
	amp: "&",
	lt: "<",
	gt: ">"
}[code]);
function charLength(text, offset, direction) {
	const code = text.charCodeAt(direction < 0 ? offset - 1 : offset);
	return (direction < 0 ? code >= 56320 && code <= 57343 : code >= 55296 && code <= 56319) ? 2 : 1;
}
function deletionTarget(type, value, at, direction) {
	if (type.includes("Word")) return wordBoundary(value, at, direction);
	if (type.includes("Line")) return lineBoundary(value, at, direction);
	return at + direction * charLength(offsetText(value), at, direction);
}
function bindTokenEditing(el, view, api) {
	const { internal } = api;
	const doc = el.ownerDocument;
	let lastEnd = -1;
	let afterSpace = false;
	let dragged = null;
	let armed = null;
	const value = () => internal.latest();
	function edit(next, selection, details) {
		if (details.group && details.at !== void 0 && details.at !== lastEnd) internal.seal();
		internal.commit(next, {
			...details,
			selection
		});
		lastEnd = details.group ? selection.end : -1;
	}
	function remove(type, range, event) {
		const current = value();
		if (range.start !== range.end) {
			armed = null;
			return edit(replaceRange(current, range, []), internal.caretAt(range.start), {
				reason: type === "deleteByCut" ? "cut" : "input-change",
				event,
				inputType: type
			});
		}
		const direction = type.includes("Backward") ? -1 : 1;
		const at = range.start;
		const neighbour = direction < 0 ? at - 1 : at;
		const token = tokenAt(current, neighbour);
		if (token && /^delete(Content|Word)/.test(type)) return removeToken(token, neighbour, event, type);
		armed = null;
		const target = Math.max(0, Math.min(deletionTarget(type, current, at, direction), valueLength(current)));
		if (target === at) return;
		const start = Math.min(at, target);
		edit(replaceRange(current, {
			start,
			end: Math.max(at, target)
		}, []), internal.caretAt(start), {
			reason: "input-change",
			event,
			inputType: type,
			group: "delete",
			at
		});
	}
	function removeToken(token, offset, event, inputType) {
		const current = value();
		const tokenId = token.id;
		const policy = internal.options().tokenDeletion ?? "whole";
		const range = {
			start: offset,
			end: offset + 1
		};
		if (policy === "select" && armed !== tokenId) {
			armed = tokenId;
			view.select(range);
			internal.say(`${token.label}, ${internal.describe(token)}, selected. Press Backspace again to remove it`);
			return;
		}
		armed = null;
		const text = policy === "revert" ? `${token.data?.trigger ?? ""}${token.label}` : "";
		const replacement = text ? [text] : [];
		const end = offset + text.length;
		edit(replaceRange(current, range, replacement), internal.caretAt(end), {
			reason: "input-change",
			event,
			inputType
		});
	}
	function onBeforeInput(event) {
		const type = event.inputType;
		if (!internal.editable()) return event.preventDefault();
		if (type === "historyUndo" || type === "historyRedo") {
			event.preventDefault();
			return type === "historyUndo" ? internal.undo(event) : internal.redo(event);
		}
		if (type === "insertCompositionText" || internal.composing()) return;
		const range = view.selection();
		if (!range) return;
		const anchor = doc.getSelection()?.anchorNode ?? null;
		if (type === "insertText" || type === "insertReplacementText") {
			const text = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
			const target = targetRange(event) ?? range;
			if (type === "insertText" && target.start === target.end && !view.inHost(anchor)) return;
			event.preventDefault();
			return insertText(text, target, event);
		}
		event.preventDefault();
		if (type === "insertParagraph" || type === "insertLineBreak") return insertText("\n", range, event);
		if (type.startsWith("delete")) return remove(type, range, event);
		if (type === "insertFromYank") insertText(event.data ?? "", range, event);
	}
	function targetRange(event) {
		const [target] = event.getTargetRanges?.() ?? [];
		if (!target) return null;
		return {
			start: view.offsetAt(target.startContainer, target.startOffset),
			end: view.offsetAt(target.endContainer, target.endOffset)
		};
	}
	function insertText(text, range, event) {
		if (afterSpace && /\S/.test(text)) internal.seal();
		afterSpace = /\s$/.test(text);
		edit(replaceRange(value(), range, [text]), internal.caretAt(range.start + text.length), {
			reason: "input-change",
			event,
			inputType: event.inputType,
			group: "insert",
			at: range.start
		});
	}
	function onInput(event) {
		if (internal.composing() || event.isComposing) return;
		reconcile(event);
	}
	function reconcile(event) {
		if (!internal.editable()) return view.render(value());
		const next = view.read();
		const selection = view.selection() ?? internal.caretAt(valueLength(next));
		const text = event?.data ?? "";
		if (afterSpace && /\S/.test(text)) internal.seal();
		if (text) afterSpace = /\s$/.test(text);
		edit(next, selection, {
			reason: "input-change",
			event,
			inputType: event?.inputType,
			group: event ? "insert" : void 0,
			at: selection.end - text.length
		});
	}
	function onKeyDown(event) {
		if (event.defaultPrevented || isComposing(event)) return;
		const mod = isApple() ? event.metaKey : event.ctrlKey;
		const key = event.key.toLowerCase();
		if (mod && !event.altKey && key === "z") {
			event.preventDefault();
			if (!internal.editable()) return;
			return event.shiftKey ? internal.redo(event) : internal.undo(event);
		}
		if (!isApple() && event.ctrlKey && key === "y") {
			event.preventDefault();
			if (internal.editable()) internal.redo(event);
			return;
		}
		if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !event.shiftKey && !mod && !event.altKey) return crossToken(event);
		if (mod && (key === "b" || key === "i" || key === "u")) return event.preventDefault();
		if (event.key === "Enter") {
			if (!((internal.options().submitShortcut ?? "enter") === "enter" ? !event.shiftKey && !mod && !event.altKey : mod && !event.shiftKey) || !internal.canSubmit()) return;
			event.preventDefault();
			internal.submit(event);
		}
	}
	function crossToken(event) {
		const range = view.selection();
		if (!range || range.start !== range.end) return;
		const forward = event.key === "ArrowRight" !== isRTL(el);
		const target = forward ? range.end : range.start - 1;
		if (!tokenAt(value(), target)) return;
		event.preventDefault();
		view.select(internal.caretAt(forward ? target + 1 : target));
	}
	function writeClipboard(data, range) {
		if (!data) return;
		const part = sliceValue(value(), range.start, range.end);
		const text = toText(part, internal.codec());
		data.setData("text/plain", internal.options().copy === "label" ? toLabel(part) : text);
		data.setData("text/html", `<span data-ui-tokens="${escapeHtml(text)}">${escapeHtml(toLabel(part))}</span>`);
	}
	function readClipboard(data) {
		if (!data) return [];
		const tokens = /data-ui-tokens="([^"]*)"/.exec(data.getData("text/html"));
		return fromText(tokens ? unescapeHtml(tokens[1]) : data.getData("text/plain"), internal.codec());
	}
	function onCopy(event) {
		const range = view.selection();
		if (!range || range.start === range.end) return;
		event.preventDefault();
		writeClipboard(event.clipboardData, range);
	}
	function onCut(event) {
		const range = view.selection();
		if (!range || range.start === range.end) return;
		event.preventDefault();
		if (!internal.editable()) return;
		writeClipboard(event.clipboardData, range);
		edit(replaceRange(value(), range, []), internal.caretAt(range.start), {
			reason: "cut",
			event
		});
	}
	function onPaste(event) {
		event.preventDefault();
		const range = view.selection();
		if (!range || !internal.editable()) return;
		const content = readClipboard(event.clipboardData);
		if (!content.length) return;
		edit(replaceRange(value(), range, content), internal.caretAt(range.start + valueLength(content)), {
			reason: "paste",
			event
		});
	}
	function onDragStart(event) {
		const range = view.selection();
		if (!range || range.start === range.end) return;
		dragged = range;
		writeClipboard(event.dataTransfer, range);
	}
	function onDragEnd() {
		dragged = null;
	}
	function onDrop(event) {
		event.preventDefault();
		const source = dragged;
		dragged = null;
		if (!internal.editable()) return;
		const point = pointFrom(event);
		let at = point ? view.offsetAt(point[0], point[1]) : valueLength(value());
		const content = readClipboard(event.dataTransfer);
		let current = value();
		if (source && !(event.ctrlKey || event.altKey)) {
			if (at > source.start && at < source.end) return;
			current = replaceRange(current, source, []);
			if (at >= source.end) at -= source.end - source.start;
		}
		edit(replaceRange(current, internal.caretAt(at), content), internal.caretAt(at + valueLength(content)), {
			reason: "drop",
			event
		});
	}
	function pointFrom(event) {
		const position = doc.caretPositionFromPoint?.(event.clientX, event.clientY);
		if (position) return [position.offsetNode, position.offset];
		const range = doc.caretRangeFromPoint?.(event.clientX, event.clientY);
		return range ? [range.startContainer, range.startOffset] : null;
	}
	function onCompositionStart() {
		internal.setComposing(true);
	}
	function onCompositionEnd() {
		internal.setComposing(false);
		internal.seal();
		reconcile();
		internal.seal();
	}
	function onSelectionChange() {
		const selected = doc.getSelection();
		if (!selected?.rangeCount || !el.contains(selected.anchorNode)) return;
		const range = view.selection();
		if (!range) return;
		if (view.inHost(selected.anchorNode) || view.inHost(selected.focusNode)) view.select(range);
		if (armed && !(range.end - range.start === 1 && tokenAt(value(), range.start)?.id === armed)) armed = null;
		internal.setSelection(range);
	}
	function onFocus() {
		internal.setFocused(true);
		internal.setSelection(view.selection());
	}
	function onBlur() {
		if (internal.composing()) internal.setComposing(false);
		internal.setFocused(false);
	}
	const listeners = [
		[
			el,
			"beforeinput",
			onBeforeInput
		],
		[
			el,
			"input",
			onInput
		],
		[
			el,
			"keydown",
			onKeyDown
		],
		[
			el,
			"copy",
			onCopy
		],
		[
			el,
			"cut",
			onCut
		],
		[
			el,
			"paste",
			onPaste
		],
		[
			el,
			"dragstart",
			onDragStart
		],
		[
			el,
			"dragend",
			onDragEnd
		],
		[
			el,
			"drop",
			onDrop
		],
		[
			el,
			"compositionstart",
			onCompositionStart
		],
		[
			el,
			"compositionend",
			onCompositionEnd
		],
		[
			el,
			"focus",
			onFocus
		],
		[
			el,
			"blur",
			onBlur
		],
		[
			doc,
			"selectionchange",
			onSelectionChange
		]
	];
	for (const [target, type, listener] of listeners) target.addEventListener(type, listener);
	if (doc.activeElement === el) onFocus();
	return () => {
		for (const [target, type, listener] of listeners) target.removeEventListener(type, listener);
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/token-input/token-input-parts.js
function editorState(state) {
	return {
		empty: valueLength(state.value) === 0,
		disabled: isDisabled(state),
		readOnly: state.readOnly
	};
}
function tokenState(state, props) {
	const token = tokensOf(state.value).find((candidate) => candidate.id === props.token) ?? {
		type: "",
		value: "",
		label: ""
	};
	return {
		token,
		selected: isSelected(state, props.token),
		pending: token.status === "pending",
		unresolved: token.status === "unresolved",
		disabled: isDisabled(state),
		readOnly: state.readOnly
	};
}
var isSelected = (state, id) => !!id && ` ${state.selected} `.includes(` ${id} `);
function editorStyles(doc) {
	writeStyle(doc, "ui-sdk-token-input", "@layer ui-sdk { :where([data-slot=\"token-input-editor\"]) { white-space: pre-wrap; overflow-wrap: anywhere } :where([data-slot=\"token-input-host\"]) { user-select: all } }");
}
var tokenInputSlots = (slot) => ({
	root: slot({ bind: (el, { api, store }) => bindInternals(el, {
		value: () => store.get().name && !isDisabled(store.get()) ? api.internal.text() : null,
		state: api.internal.text,
		restore: api.internal.restore,
		valueMissing: () => store.get().required && !isDisabled(store.get()) && valueLength(store.get().value) === 0,
		message: () => valueMissingMessage("text"),
		anchor: () => api.editor.element,
		focus: () => api.focus(),
		reset: api.internal.reset,
		disabled: api.internal.setFormDisabled,
		subscribe: store.subscribe
	}) }),
	editor: slot({
		role: "textbox",
		focus: "native",
		props: { placeholder: "string" },
		state: editorState,
		attrs: (state, { id, props }) => {
			const { empty, disabled, readOnly } = editorState(state);
			return {
				id: `${id}-editor`,
				"aria-multiline": "true",
				contenteditable: disabled ? "false" : "true",
				"aria-placeholder": props.placeholder,
				"aria-disabled": disabled ? "true" : void 0,
				"aria-readonly": readOnly ? "true" : void 0,
				"aria-required": state.required ? "true" : void 0,
				"data-empty": empty ? "" : void 0,
				"data-disabled": disabled ? "" : void 0,
				"data-readonly": readOnly ? "" : void 0
			};
		},
		bind(el, { api, store }) {
			editorStyles(el.ownerDocument);
			const view = createTokenView(el, {
				describe: api.internal.describe,
				customContent: () => store.get().custom,
				onHosts: () => measured(() => store.set({ hosts: store.get().hosts + 1 }))
			});
			const typed = view.typedBeforeBind(store.get().value);
			api.internal.setView(view);
			let bound = true;
			if (typed) queueMicrotask(() => bound && api.internal.commit(typed, {
				reason: "input-change",
				selection: api.internal.caretAt(valueLength(typed))
			}));
			const unbind = bindTokenEditing(el, view, api);
			let selected = "";
			const writeSelected = () => {
				const state = store.get();
				if (state.selected === selected) return;
				selected = state.selected;
				for (const token of tokensOf(state.value)) view.hostElement(token.id)?.toggleAttribute("data-selected", isSelected(state, token.id));
			};
			let custom = store.get().custom;
			const writeLabels = () => {
				if (store.get().custom === custom) return;
				custom = store.get().custom;
				view.showLabels();
			};
			const unsubscribe = store.subscribe(() => {
				writeSelected();
				writeLabels();
			});
			return () => {
				bound = false;
				unsubscribe();
				unbind();
				api.internal.setView(void 0);
				view.destroy();
			};
		}
	}),
	token: slot({
		props: { token: "string" },
		state: (state, { props }) => tokenState(state, props),
		attrs: (state, { props }) => {
			const { token, pending, unresolved, disabled, readOnly } = tokenState(state, props);
			return {
				"data-token-type": token.type,
				"data-pending": pending ? "" : void 0,
				"data-unresolved": unresolved ? "" : void 0,
				"data-disabled": disabled ? "" : void 0,
				"data-readonly": readOnly ? "" : void 0
			};
		},
		live: live((state, { props }) => ({ "data-selected": isSelected(state, props.token) ? "" : void 0 }))
	}),
	"token-remove": slot({
		props: { token: "string" },
		attrs: (state) => ({
			"aria-hidden": "true",
			"data-disabled": isDisabled(state) ? "" : void 0,
			"data-readonly": state.readOnly ? "" : void 0
		}),
		on: pressKeepsFocus,
		press: ({ api, props }, event) => {
			if (api.internal.editable()) api.internal.removeToken(props.token, {
				reason: "remove-press",
				event
			});
		}
	}),
	"form-input": slot({
		attrs: (state, { id, api }) => ({
			id: `${id}-form-input`,
			name: state.name,
			value: api.internal.text(),
			form: state.form,
			required: state.required ? "" : void 0,
			disabled: state.disabled ? "" : void 0,
			"aria-hidden": "true",
			tabindex: "-1",
			style: hiddenInputStyle
		}),
		bind: (el, { api, store }) => bindValueInput(el, {
			value: api.internal.text,
			subscribe: store.subscribe,
			focus: () => api.focus(),
			reset: api.internal.reset,
			disabled: api.internal.setFormDisabled
		})
	})
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/token-input/token-input-api.js
var userReasons = /* @__PURE__ */ new Set([
	"input-change",
	"paste",
	"drop",
	"cut"
]);
var normalized = /* @__PURE__ */ new WeakMap();
function normalizedOnce(value) {
	let result = normalized.get(value);
	if (!result) normalized.set(value, result = normalizeValue(value));
	return result;
}
function initialTokenInputState(options) {
	const initial = normalizedOnce(options.defaultValue ?? []);
	return {
		value: options.value ? normalizedOnce(options.value) : initial,
		initial,
		selected: "",
		hosts: 0,
		custom: false,
		disabled: !!options.disabled,
		formDisabled: false,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form
	};
}
function syncTokenInputState(options) {
	return {
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		...options.value === void 0 ? {} : { value: normalizedOnce(options.value) },
		...options.defaultValue === void 0 ? {} : { initial: normalizedOnce(options.defaultValue) }
	};
}
function selectedIds(value, range) {
	if (!range || range.start === range.end) return "";
	let at = 0;
	const ids = [];
	for (const segment of value) {
		if (isToken(segment) && at >= range.start && at < range.end) ids.push(segment.id);
		at += isToken(segment) ? 1 : segment.length;
	}
	return ids.join(" ");
}
var defaultDescription = (token) => `${token.type}${token.status === "pending" ? ", loading" : token.status === "unresolved" ? ", unresolved" : ""}`;
function ownerForm(el, formId) {
	if (!el) return null;
	if (formId === void 0) return el.closest("form");
	const root = el.getRootNode();
	const named = "getElementById" in root ? root.getElementById(formId) : el.ownerDocument.getElementById(formId);
	return named instanceof HTMLFormElement ? named : null;
}
function tokenInputApiBody(context) {
	const { id, store, options, element } = context;
	const change = createChange(context);
	let view;
	let selection = null;
	let focused = false;
	let composing = false;
	let pendingSelection;
	let committed = store.get().value;
	const listeners = /* @__PURE__ */ new Set();
	const history = createUndoStack({
		value: store.get().value,
		selection: null
	}, () => options().history);
	let messages = [];
	const codec = () => options().codec ?? defaultCodec;
	const describe = (token) => options().getTokenDescription?.(token) ?? defaultDescription(token);
	const editable = () => {
		const state = store.get();
		return !isDisabled(state) && !state.readOnly;
	};
	const emit = (change2) => listeners.forEach((listener) => listener(change2));
	function say(message) {
		messages.push(message);
		announce(messages.join(". "));
		queueMicrotask(() => messages = []);
	}
	function caretAt(offset) {
		return {
			start: offset,
			end: offset
		};
	}
	function commit(next, { reason, event, inputType, selection: after, group, record = true }) {
		const before = committed;
		const value = normalizeValue(next);
		normalized.set(value, value);
		if (sameValue(before, value)) {
			if (after) setSelection(after);
			return false;
		}
		const removed = removedTokens(before, value);
		pendingSelection = after;
		if (after) selection = after;
		committed = value;
		if (!change("value", value, {
			reason,
			event,
			inputType,
			removed
		})) {
			committed = before;
			pendingSelection = void 0;
			render();
			return false;
		}
		if (record) history.record({
			value,
			selection: after ?? null
		}, { group });
		emit({
			type: "input",
			...textDiff(offsetText(before), offsetText(value)),
			user: userReasons.has(reason)
		});
		for (const token of removed) say(`Removed ${describe(token)} ${token.label}`);
		if (options().value !== void 0) setTimeout(() => {
			if (committed !== value || store.get().value === value) return;
			committed = store.get().value;
			render();
		});
		return true;
	}
	function render() {
		if (!view) return;
		view.render(store.get().value);
		const length = valueLength(store.get().value);
		const target = pendingSelection ?? (focused ? selection : null);
		pendingSelection = void 0;
		if (target && focused) view.select({
			start: Math.min(target.start, length),
			end: Math.min(target.end, length)
		});
	}
	let shown = store.get().value;
	store.subscribe(() => {
		const { value } = store.get();
		if (value === shown) return;
		shown = value;
		if (value !== committed) {
			if (!sameValue(value, committed)) history.record({
				value,
				selection: null
			});
			committed = value;
		}
		render();
	});
	function setSelection(next) {
		selection = next;
		if (next && view && focused) view.select(next);
	}
	function insertAt(range, content, { reason, event, pending }) {
		const value = committed;
		const inserted = Array.isArray(content) ? normalizeValue(content) : typeof content === "string" ? [content] : normalizeValue([{
			...content,
			...pending ? { status: "pending" } : {}
		}]);
		const token = inserted.length === 1 && isToken(inserted[0]) ? inserted[0] : void 0;
		const following = offsetText(value)[range.end];
		if (token && (following === void 0 || !/\s/.test(following))) inserted.push(" ");
		const end = range.start + valueLength(inserted);
		const next = replaceRange(value, range, inserted);
		if (!commit(next, {
			reason,
			event,
			selection: caretAt(end)
		})) return false;
		if (token) say(`Inserted ${describe(token)} ${token.label}`);
		if (!token || !pending) return true;
		const tokenId = tokenAt(next, range.start).id;
		pending.then((patch) => updateToken(tokenId, {
			...patch ?? {},
			status: patch?.status
		}), () => {
			say(`Couldn't add ${token.label}`);
			removeToken(tokenId, {
				reason: "imperative",
				record: false
			});
		});
		return true;
	}
	function updateToken(tokenId, patch) {
		const update = (value) => value.map((segment) => isToken(segment) && segment.id === tokenId ? {
			...segment,
			...patch
		} : segment);
		history.map((entry) => ({
			...entry,
			value: update(entry.value)
		}));
		const before = tokensOf(committed).find((token) => token.id === tokenId);
		if (!before) return false;
		const changed = commit(update(committed), {
			reason: "imperative",
			record: false
		});
		if (before.status === "pending" && !patch.status) say(`${patch.label ?? before.label} ready`);
		return changed;
	}
	function removeToken(tokenId, { reason = "imperative", record = true, event } = {}) {
		const remove = (value) => value.filter((segment) => !(isToken(segment) && segment.id === tokenId));
		if (!record) history.map((entry) => ({
			...entry,
			value: remove(entry.value)
		}));
		return commit(remove(committed), {
			reason,
			event,
			record
		});
	}
	function undo(event) {
		const entry = history.undo();
		return !!entry && commit(entry.value, {
			reason: "undo",
			event,
			selection: entry.selection ?? void 0,
			record: false
		});
	}
	function redo(event) {
		const entry = history.redo();
		return !!entry && commit(entry.value, {
			reason: "redo",
			event,
			selection: entry.selection ?? void 0,
			record: false
		});
	}
	function submit(event) {
		const onSubmit = options().onSubmit;
		if (onSubmit) return onSubmit(store.get().value, { event });
		ownerForm(element("editor"), store.get().form)?.requestSubmit();
	}
	const canSubmit = () => !!options().onSubmit || !!ownerForm(element("editor"), store.get().form);
	return {
		id,
		editor: {
			get element() {
				return element("editor");
			},
			textBefore(length) {
				if (!focused || !selection) return null;
				const caret = selection.end;
				const offset = Math.max(0, caret - length);
				return {
					text: offsetText(committed).slice(offset, caret),
					offset
				};
			},
			selection: () => focused ? selection : null,
			rectAt: (offset) => view?.rectAt(offset) ?? null,
			replace: (range, content, replaceOptions) => insertAt(range, content, {
				reason: "item-press",
				pending: replaceOptions?.pending
			}),
			subscribe(listener) {
				listeners.add(listener);
				return () => listeners.delete(listener);
			},
			composing: () => composing,
			tokens: true,
			submit
		},
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => commit(value, {
			reason,
			event,
			selection: caretAt(valueLength(normalizeValue(value)))
		}),
		getText: (custom) => toText(store.get().value, custom ?? codec()),
		getLabel: () => toLabel(store.get().value),
		insert(content, { at = "caret", resolve, reason = "imperative", event } = {}) {
			const length = valueLength(committed);
			return insertAt(typeof at === "object" ? at : at === "end" || !selection ? caretAt(length) : selection, content, {
				reason,
				event,
				pending: resolve
			});
		},
		updateToken,
		removeToken: (tokenId, { reason, event } = {}) => removeToken(tokenId, {
			reason,
			event
		}),
		undo: () => undo(),
		redo: () => redo(),
		canUndo: history.canUndo,
		canRedo: history.canRedo,
		clear: ({ reason = "imperative", event } = {}) => commit([], {
			reason,
			event,
			selection: caretAt(0)
		}),
		focus({ at = "end" } = {}) {
			const el = element("editor");
			if (!el) return;
			el.focus({ preventScroll: true });
			setSelection(caretAt(at === "start" ? 0 : valueLength(store.get().value)));
		},
		internal: {
			options,
			editable,
			codec,
			describe,
			commit,
			undo,
			redo,
			submit,
			canSubmit,
			say,
			seal: history.seal,
			latest: () => committed,
			removeToken,
			caretAt,
			setView(next) {
				view = next;
				if (next) render();
			},
			view: () => view,
			setSelection(next) {
				selection = next;
				store.set({ selected: selectedIds(store.get().value, next) });
				emit({ type: "selection" });
			},
			selection: () => selection,
			setFocused(next) {
				focused = next;
				if (!next) emit({ type: "selection" });
			},
			setComposing(next) {
				composing = next;
				emit({ type: next ? "compositionstart" : "compositionend" });
			},
			composing: () => composing,
			hosts: () => view?.hosts() ?? [],
			setCustom: (custom) => store.set({ custom }),
			text: () => toText(store.get().value, codec()),
			reset() {
				if (!keepsValueOnReset(options().value, options().defaultValue)) commit(store.get().initial, {
					reason: "reset",
					selection: caretAt(0)
				});
			},
			setFormDisabled: (formDisabled) => store.set({ formDisabled }),
			restore: (saved) => commit(codec().parse(saved), { reason: "restore" })
		}
	};
}
var tokenInputApi = tokenInputApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/token-input/token-input.js
function createTokenInputController() {
	return createController();
}
var valueAttribute = (attribute) => attribute === null ? void 0 : fromText(attribute);
var tokenInput = /* @__PURE__ */ definePrimitive({
	name: "token-input",
	options: {
		value: valueAttribute,
		defaultValue: "value",
		onValueChange: "callback",
		onSubmit: "callback",
		submitShortcut: "string",
		tokenDeletion: "string",
		copy: "string",
		codec: "value",
		getTokenDescription: "value",
		history: "value",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		controller: "value"
	},
	state: initialTokenInputState,
	live: ["selected"],
	sync: syncTokenInputState,
	api: tokenInputApi,
	slots: (slot) => tokenInputSlots(slot),
	agent: { actions: [
		"setValue",
		"insert",
		"removeToken",
		"clear"
	] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/editor-context.js
var import_react_dom = require_react_dom();
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var EditorContext = import_react.createContext(void 0);
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/token-input.js
var import_jsx_runtime = require_jsx_runtime();
var TokenContext = import_react.createContext(null);
function useTokenId(part) {
	const id = import_react.useContext(TokenContext);
	if (!id) throw new Error(`<${part}> must be used inside renderToken.`);
	return id;
}
function TokenInput({ children, renderToken, ...options }) {
	const field = useFieldControl();
	const input = usePrimitive(tokenInput, {
		...options,
		name: options.name ?? field?.name,
		disabled: options.disabled || field?.disabled
	});
	const custom = !!renderToken;
	import_react.useLayoutEffect(() => input.api.internal.setCustom(custom), [custom]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle: input,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EditorContext.Provider, {
			value: input.api.editor,
			children: [
				children,
				renderToken && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tokens, {
					input,
					renderToken
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormInput, {})
			]
		})
	});
}
function Tokens({ input, renderToken }) {
	const version = () => renderVersion(input.instance);
	import_react.useSyncExternalStore(input.instance.subscribe, version, version);
	return input.api.internal.hosts().map(({ id, token, host }) => (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenContext.Provider, {
		value: id,
		children: renderToken(token)
	}), host, id));
}
function FormInput() {
	const render = ({ value, ...props }) => props.name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		...props,
		defaultValue: value
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, {});
	return usePart(tokenInput, "form-input", {}, { render }, "textarea");
}
function TokenInputEditor({ placeholder, render, ...props }) {
	const input = useHandle(tokenInput);
	const [html] = import_react.useState(() => ({ __html: renderStaticHtml(input.state.value, input.api.internal.describe) }));
	const element = {
		...props,
		dangerouslySetInnerHTML: html,
		suppressHydrationWarning: true,
		render: controlRender(useFieldControl(props), "div", render)
	};
	return usePart(input, "editor", { placeholder }, element);
}
function TokenInputToken(props) {
	const id = useTokenId("TokenInputToken");
	return usePart(tokenInput, "token", {
		id,
		token: id
	}, props, "span");
}
function TokenInputTokenRemove(props) {
	const id = useTokenId("TokenInputTokenRemove");
	return usePart(tokenInput, "token-remove", {
		id,
		token: id
	}, props, "span");
}
//#endregion
export { TokenInput, TokenInputEditor, TokenInputToken, TokenInputTokenRemove, createTokenInputController, defaultCodec, fromText, toLabel, toText };

//# sourceMappingURL=@ui-sdk_react_token-input.js.map