//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/text/caret.js
var mirrored = [
	"direction",
	"boxSizing",
	"borderTopWidth",
	"borderRightWidth",
	"borderBottomWidth",
	"borderLeftWidth",
	"paddingTop",
	"paddingRight",
	"paddingBottom",
	"paddingLeft",
	"fontStyle",
	"fontVariant",
	"fontWeight",
	"fontStretch",
	"fontSize",
	"fontSizeAdjust",
	"lineHeight",
	"fontFamily",
	"fontFeatureSettings",
	"textAlign",
	"textTransform",
	"textIndent",
	"letterSpacing",
	"wordSpacing",
	"tabSize",
	"wordBreak",
	"overflowWrap"
];
function measureInMirror(field, offset) {
	const doc = field.ownerDocument;
	const style = getComputedStyle(field);
	const mirror = doc.createElement("div");
	const target = mirror.style;
	for (const name of mirrored) target[name] = style[name];
	const multiline = field.localName === "textarea";
	target.position = "absolute";
	target.visibility = "hidden";
	target.top = "0";
	target.left = "-9999px";
	target.overflow = "hidden";
	target.boxSizing = "content-box";
	target.borderStyle = "solid";
	target.whiteSpace = multiline ? "pre-wrap" : "pre";
	target.width = `${field.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)}px`;
	const marker = doc.createElement("span");
	marker.textContent = "​";
	const value = field.value;
	mirror.append(value.slice(0, offset), marker, value.slice(offset));
	doc.body.append(mirror);
	const result = {
		x: marker.offsetLeft,
		y: marker.offsetTop,
		height: marker.offsetHeight
	};
	mirror.remove();
	return result;
}
function nativeRect(field, offset) {
	if (typeof field.createValueRange !== "function") return null;
	try {
		const rect = field.createValueRange(offset, offset).getBoundingClientRect();
		if (rect.height === 0 && rect.width === 0 && rect.x === 0 && rect.y === 0) return null;
		return {
			x: rect.x,
			y: rect.y,
			width: 0,
			height: rect.height
		};
	} catch {
		return null;
	}
}
function createCaretRects(field) {
	let cache = null;
	return (offset) => {
		if (!field.isConnected) return null;
		const native = nativeRect(field, offset);
		if (native) return native;
		const width = field.clientWidth;
		if (!cache || cache.value !== field.value || cache.offset !== offset || cache.width !== width) cache = {
			value: field.value,
			offset,
			width,
			rect: measureInMirror(field, offset)
		};
		const box = field.getBoundingClientRect();
		return {
			x: box.left + cache.rect.x - field.scrollLeft,
			y: box.top + cache.rect.y - field.scrollTop,
			width: 0,
			height: cache.rect.height
		};
	};
}
function textDiff(before, after) {
	let start = 0;
	const shortest = Math.min(before.length, after.length);
	while (start < shortest && before[start] === after[start]) start++;
	let end = 0;
	while (end < shortest - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
	return {
		range: {
			start,
			end: before.length - end
		},
		inserted: after.slice(start, after.length - end)
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/undo-stack.js
var defaults = {};
function createUndoStack(initial, options = defaults) {
	const settings = () => (typeof options === "function" ? options() : options) ?? defaults;
	let entries = [initial];
	let index = 0;
	let open = null;
	return {
		record(state, { group, time = Date.now() } = {}) {
			const { limit = 100, groupDelay = 500 } = settings();
			entries = entries.slice(0, index + 1);
			if (!!group && open?.group === group && time - open.time < groupDelay) entries[index] = state;
			else {
				entries.push(state);
				if (entries.length > limit + 1) entries.shift();
				index = entries.length - 1;
			}
			open = group ? {
				group,
				time
			} : null;
		},
		seal() {
			open = null;
		},
		undo() {
			open = null;
			if (index === 0) return;
			return entries[--index];
		},
		redo() {
			open = null;
			if (index === entries.length - 1) return;
			return entries[++index];
		},
		canUndo: () => index > 0,
		canRedo: () => index < entries.length - 1,
		map(update) {
			entries = entries.map(update);
		},
		reset(state) {
			entries = [state];
			index = 0;
			open = null;
		}
	};
}
//#endregion
export { createCaretRects as n, textDiff as r, createUndoStack as t };

//# sourceMappingURL=undo-stack-DeeSJEpn.js.map