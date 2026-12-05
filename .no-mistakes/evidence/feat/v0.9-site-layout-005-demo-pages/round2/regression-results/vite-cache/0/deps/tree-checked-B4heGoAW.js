import { E as sameValue } from "./part-hGjkjwsP.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/selection/listbox-range.js
function keysBetween(order, from, to) {
	const start = order.indexOf(from);
	const end = order.indexOf(to);
	if (start === -1 || end === -1) return [];
	return order.slice(Math.min(start, end), Math.max(start, end) + 1);
}
function rangeSelection(order, anchor, to, { additive, selectable }) {
	const range = keysBetween(order, anchor.key, to).filter(selectable);
	const base = additive ? anchor.base : [];
	const kept = new Set(base);
	return [...base, ...range.filter((key) => !kept.has(key))];
}
function toggledKeys(selected, key) {
	return selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key];
}
function allToggled(selected, selectable) {
	const current = new Set(selected);
	if (selectable.length && selectable.every((key) => current.has(key))) {
		const removed = new Set(selectable);
		return selected.filter((key) => !removed.has(key));
	}
	return [...selected, ...selectable.filter((key) => !current.has(key))];
}
function isSameKeys(a, b) {
	return a.length === b.length && a.every((key, index) => key === b[index]);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/selection/selection-model.js
function createKeySelection(config) {
	const { keys, set, order, selectable } = config;
	let anchor = null;
	return {
		toggle(key, why) {
			if (!selectable(key)) return;
			const next = toggledKeys(keys(), key);
			if (set(next, why)) anchor = {
				key,
				base: next
			};
		},
		replace(key, why) {
			if (!selectable(key)) return;
			if (!isSameKeys(keys(), [key]) && !set([key], why)) return;
			anchor = {
				key,
				base: [key]
			};
		},
		extend(to, { from, additive }, why) {
			const list = order();
			if (!anchor || !list.includes(anchor.key)) anchor = {
				key: from ?? to,
				base: keys()
			};
			const next = rangeSelection(list, anchor, to, {
				additive,
				selectable
			});
			if (!isSameKeys(next, keys())) set(next, why);
		},
		toggleAll(why) {
			const next = allToggled(keys(), order().filter(selectable));
			if (!isSameKeys(next, keys())) set(next, why);
		},
		anchor: () => anchor?.key ?? null,
		setAnchor(key) {
			anchor = key === null ? null : {
				key,
				base: [...keys()]
			};
		},
		resetAnchor() {
			anchor = null;
		}
	};
}
function sameMembers(a, b) {
	const members = new Set(b);
	return a.length === b.length && a.every((key) => members.has(key));
}
function createSelection(context, options) {
	const { store } = context;
	const keys = () => store.get()[options.key] ?? [];
	const multiple = () => options.multiple?.() ?? false;
	const selectable = (key) => options.selectable?.(key) ?? true;
	let requested = null;
	const model = createKeySelection({
		keys,
		order: options.order,
		selectable,
		set(next, why) {
			requested = next;
			const done = options.set(next, why);
			if (!done) requested = null;
			return done;
		}
	});
	let previous = keys();
	context.onDestroy(store.subscribe(() => {
		const current = keys();
		if (current === previous) return;
		const kept = sameMembers(current, previous);
		previous = current;
		if (kept) return;
		const own = requested !== null && sameMembers(requested, current);
		requested = null;
		if (!own || !current.length) model.resetAnchor();
	}));
	return {
		isSelected: (key) => keys().includes(key),
		choose: (key, why) => model.replace(key, why),
		toggle(key, why) {
			if (multiple()) return model.toggle(key, why);
			if (!selectable(key)) return;
			if (isSameKeys(keys(), [key])) model.toggle(key, why);
			else model.replace(key, why);
		},
		extend(key, why) {
			if (!multiple()) return model.replace(key, why);
			model.extend(key, {
				from: why.from ?? null,
				additive: why.additive ?? true
			}, why);
		},
		toggleAll(why) {
			if (multiple()) model.toggleAll(why);
		},
		anchor: model.anchor,
		setAnchor: model.setAnchor
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/tree-collection.js
function createTreeCollection(nodes) {
	const entries = /* @__PURE__ */ new Map();
	const roots = [];
	for (const node of nodes) {
		if (entries.has(node.key)) continue;
		entries.set(node.key, {
			parent: node.parent,
			children: [],
			branch: !!node.branch,
			index: 0
		});
	}
	for (const [key, entry] of entries) {
		const parent2 = entry.parent === null ? void 0 : entries.get(entry.parent);
		if (!parent2) entry.parent = null;
		entry.index = (parent2 ? parent2.children : roots).push(key);
	}
	const none = [];
	const children = (key) => key === null ? roots : entries.get(key)?.children ?? none;
	const parent = (key) => entries.get(key)?.parent ?? null;
	function ancestors(key) {
		const found = [];
		for (let up = parent(key); up !== null; up = parent(up)) found.unshift(up);
		return found;
	}
	function walk(key, enter, into) {
		for (const child of children(key)) {
			into.push(child);
			if (enter(child)) walk(child, enter, into);
		}
		return into;
	}
	let lastExpanded;
	let lastVisible = none;
	return {
		size: entries.size,
		has: (key) => entries.has(key),
		parent,
		children,
		isBranch: (key) => {
			const entry = entries.get(key);
			return !!entry && (entry.branch || entry.children.length > 0);
		},
		level: (key) => ancestors(key).length + 1,
		position(key) {
			const entry = entries.get(key);
			if (!entry) return {
				index: 0,
				size: 0
			};
			return {
				index: entry.index,
				size: children(entry.parent).length
			};
		},
		ancestors,
		descendants: (key) => walk(key, () => true, []),
		keys: () => walk(null, () => true, []),
		visible(expanded) {
			if (lastExpanded && sameValue(lastExpanded, expanded)) return lastVisible;
			const open = new Set(expanded);
			lastExpanded = [...expanded];
			return lastVisible = walk(null, (key) => open.has(key), []);
		}
	};
}
function treeDataNodes(items) {
	const nodes = [];
	const add = (list, parent) => {
		for (const item of list) {
			nodes.push({
				key: item.value,
				parent,
				branch: item.children !== void 0,
				item
			});
			if (item.children) add(item.children, item.value);
		}
	};
	add(items, null);
	return nodes;
}
function treeFromPaths(paths) {
	const top = [];
	const folders = /* @__PURE__ */ new Map();
	const folder = (path, label, into) => {
		let children = folders.get(path);
		if (!children) {
			folders.set(path, children = []);
			into.push({
				value: path,
				label,
				children
			});
		}
		return children;
	};
	for (const path of paths) {
		const segments = path.split("/");
		const isFolder = segments.at(-1) === "";
		if (isFolder) segments.pop();
		let into = top;
		let prefix = "";
		segments.forEach((segment, index) => {
			prefix = prefix ? `${prefix}/${segment}` : segment;
			if (index < segments.length - 1 || isFolder) into = folder(prefix, segment, into);
			else if (!into.some((item) => item.value === prefix)) into.push({
				value: prefix,
				label: segment
			});
		});
	}
	const foldersFirst = (items) => [...items.filter((item) => item.children), ...items.filter((item) => !item.children)].map((item) => item.children ? {
		...item,
		children: foldersFirst(item.children)
	} : item);
	return foldersFirst(top);
}
function visibleTreeRows(items, expanded) {
	const open = new Set(expanded);
	const rows = [];
	const add = (list, parent, level) => {
		for (const item of list) {
			rows.push({
				item,
				parent,
				level,
				index: rows.length
			});
			if (item.children && open.has(item.value)) add(item.children, item.value, level + 1);
		}
	};
	add(items, null, 1);
	return rows;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/tree-checked.js
var isLeaf = (tree, key) => tree.children(key).length === 0;
function checkedLeaves(tree, value) {
	const leaves = /* @__PURE__ */ new Set();
	for (const key of value) {
		if (!tree.has(key)) continue;
		if (isLeaf(tree, key)) leaves.add(key);
		else for (const below of tree.descendants(key)) if (isLeaf(tree, below)) leaves.add(below);
	}
	return leaves;
}
function treeCheckedStates(tree, value, strategy = "leaf") {
	const states = /* @__PURE__ */ new Map();
	if (strategy === "independent") {
		for (const key of value) states.set(key, true);
		return (key) => states.get(key) ?? false;
	}
	const leaves = checkedLeaves(tree, value);
	const count = (key) => {
		if (isLeaf(tree, key)) {
			const checked2 = leaves.has(key);
			if (checked2) states.set(key, true);
			return [1, checked2 ? 1 : 0];
		}
		let total = 0;
		let checked = 0;
		for (const child of tree.children(key)) {
			const [childTotal, childChecked] = count(child);
			total += childTotal;
			checked += childChecked;
		}
		if (checked) states.set(key, checked === total ? true : "indeterminate");
		return [total, checked];
	};
	for (const root of tree.children(null)) count(root);
	return (key) => states.get(key) ?? false;
}
function report(tree, leaves, strategy) {
	const state = treeCheckedStates(tree, [...leaves], "leaf");
	const keys = tree.keys();
	if (strategy === "leaf") return keys.filter((key) => leaves.has(key));
	if (strategy === "branch") return keys.filter((key) => state(key) === true);
	return keys.filter((key) => {
		if (state(key) !== true) return false;
		const parent = tree.parent(key);
		return parent === null || state(parent) !== true;
	});
}
function toggleTreeChecked(tree, value, key, { strategy = "leaf", checkable = () => true } = {}) {
	if (!checkable(key)) return [...value];
	if (strategy === "independent") return value.includes(key) ? value.filter((checked) => checked !== key) : [...value, key];
	const leaves = checkedLeaves(tree, value);
	const below = isLeaf(tree, key) ? [key] : tree.descendants(key).filter((node) => isLeaf(tree, node));
	const depth = tree.ancestors(key).length + 1;
	const affected = below.filter((leaf) => checkable(leaf) && tree.ancestors(leaf).slice(depth).every((node) => checkable(node)));
	const check = !affected.every((leaf) => leaves.has(leaf));
	for (const leaf of affected) if (check) leaves.add(leaf);
	else leaves.delete(leaf);
	return report(tree, leaves, strategy);
}
//#endregion
export { treeFromPaths as a, isSameKeys as c, treeDataNodes as i, treeCheckedStates as n, visibleTreeRows as o, createTreeCollection as r, createSelection as s, toggleTreeChecked as t };

//# sourceMappingURL=tree-checked-B4heGoAW.js.map