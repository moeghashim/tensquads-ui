"use client";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { o as opensElsewhere } from "./button-B5RCHwbx.js";
import { f as usePart, n as createParts, u as useHandle } from "./use-primitive-ByaYthYR.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/pagination/pagination-range.js
var count = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;
var span = (start, end) => Array.from({ length: end - start + 1 }, (_, index) => start + index);
function paginationRange({ page, pageCount, siblings, boundaries }) {
	const total = count(pageCount, 0);
	const around = count(siblings, 1);
	const ends = count(boundaries, 1);
	if (total === 0) return [];
	const current = clampPage(page, total);
	if (total <= 2 * ends + 2 * around + 3) return span(1, total);
	const start = Math.min(Math.max(current - around, ends + 2), total - ends - 1 - 2 * around);
	const end = start + 2 * around;
	return [
		...span(1, ends),
		start > ends + 2 ? "ellipsis-start" : ends + 1,
		...span(start, end),
		end < total - ends - 1 ? "ellipsis-end" : total - ends,
		...span(total - ends + 1, total)
	];
}
function clampPage(page, pageCount) {
	if (!Number.isFinite(page)) return 1;
	return Math.min(Math.max(Math.round(page), 1), Math.max(1, pageCount));
}
function pageCountOf(total, pageSize) {
	if (!Number.isFinite(total) || !Number.isFinite(pageSize) || pageSize <= 0) return 1;
	return Math.max(1, Math.ceil(total / pageSize));
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/pagination/pagination.js
function createPaginationController() {
	return createController();
}
var currentPage = (state) => clampPage(state.page, state.pageCount);
function stepTarget(state, step, holds = true) {
	if (holds && state.held?.step === step) return {
		page: state.held.page,
		disabled: false
	};
	const page = currentPage(state);
	const target = {
		previous: page - 1,
		next: page + 1,
		first: 1,
		last: state.pageCount
	}[step];
	const atEnd = step === "previous" || step === "first" ? page === 1 : page === state.pageCount;
	return {
		page: clampPage(target, state.pageCount),
		disabled: atEnd
	};
}
function stepPart(state, step) {
	const target = stepTarget(state, step);
	return state.disabled ? {
		...target,
		disabled: true
	} : target;
}
function partAttrs(state, page, disabled) {
	const disabledAttrs = {
		"aria-disabled": disabled ? "true" : void 0,
		"data-disabled": disabled ? "" : void 0
	};
	if (!state.getHref) return {
		type: "button",
		...disabledAttrs
	};
	if (disabled) return {
		tabindex: "-1",
		...disabledAttrs
	};
	return { href: state.getHref(page) };
}
var settings = (options) => ({
	pageCount: options.pageCount !== void 0 ? Math.max(1, Math.floor(options.pageCount) || 1) : options.total !== void 0 ? pageCountOf(options.total, options.pageSize ?? 10) : 1,
	siblings: options.siblings ?? 1,
	boundaries: options.boundaries ?? 1,
	getHref: options.getHref,
	disabled: !!options.disabled
});
var pagination = /* @__PURE__ */ definePrimitive({
	name: "pagination",
	options: {
		page: "number",
		defaultPage: "number",
		onPageChange: "callback",
		pageCount: "number",
		total: "number",
		pageSize: "number",
		siblings: "number",
		boundaries: "number",
		getHref: "value",
		disabled: "boolean",
		controller: "value"
	},
	state: (options) => ({
		page: options.page ?? options.defaultPage ?? 1,
		held: null,
		...settings(options)
	}),
	controlled: ["page"],
	sync: (options) => ({
		...options.page === void 0 ? {} : { page: options.page },
		...settings(options)
	}),
	api: (context) => {
		const { store, element } = context;
		const change = createChange(context);
		let cached;
		function items() {
			const state = store.get();
			const page = currentPage(state);
			const key = `${page}:${state.pageCount}:${state.siblings}:${state.boundaries}`;
			if (cached?.key !== key) cached = {
				key,
				items: paginationRange({
					...state,
					page,
					pageCount: state.pageCount
				})
			};
			return cached.items;
		}
		function keepFocus(pressed) {
			const root = element("root");
			const doc = root?.ownerDocument;
			if (!pressed || !doc || !root.contains(doc.activeElement)) return;
			requestAnimationFrame(() => {
				if (doc.activeElement && doc.activeElement !== doc.body) return;
				const page = currentPage(store.get());
				(pressed.el.isConnected ? pressed.el : pressed.slot === "link" ? elements(context, "link").find((link) => link.props?.page === page)?.el : element(pressed.slot))?.focus({ preventScroll: true });
			});
		}
		function go(page, reason, event, pressed) {
			const state = store.get();
			const target = clampPage(page, state.pageCount);
			if (target === currentPage(state)) return false;
			keepFocus(pressed);
			return change("page", target, {
				reason,
				event
			});
		}
		const step = (kind) => ({ reason = "imperative", event } = {}) => {
			const target = stepTarget(store.get(), kind, false);
			return !target.disabled && go(target.page, reason, event);
		};
		return {
			getPage: () => currentPage(store.get()),
			getPageCount: () => store.get().pageCount,
			setPage: (page, { reason = "imperative", event } = {}) => go(page, reason, event),
			next: step("next"),
			previous: step("previous"),
			first: step("first"),
			last: step("last"),
			internal: {
				items,
				press(slot, target, event, el) {
					if (target.disabled) return event?.preventDefault();
					if (opensElsewhere(event, el) || target.page === currentPage(store.get())) return;
					const reason = slot === "link" ? "item-press" : `${slot}-press`;
					if (slot !== "link" && el?.matches("a[href]")) {
						store.set({ held: {
							step: slot,
							page: target.page
						} });
						setTimeout(() => store.set({ held: null }));
					}
					if (!go(target.page, reason, event, el && {
						el,
						slot
					})) event?.preventDefault();
				}
			}
		};
	},
	slots: (slot) => {
		const rangeState = (state, { api }) => ({
			page: currentPage(state),
			pageCount: state.pageCount,
			items: api.internal.items()
		});
		const stepSlot = (kind) => slot({
			role: (state) => state.getHref && stepPart(state, kind).disabled ? "link" : void 0,
			roles: ["link"],
			focus: "native",
			state: (state) => stepPart(state, kind),
			attrs: (state) => {
				const target = stepPart(state, kind);
				return partAttrs(state, target.page, target.disabled);
			},
			press: ({ api, store, el }, event) => api.internal.press(kind, stepPart(store.get(), kind), event, el)
		});
		return {
			root: slot({
				role: "navigation",
				state: rangeState,
				attrs: (state) => ({ "data-disabled": state.disabled ? "" : void 0 })
			}),
			list: slot({
				role: "list",
				state: rangeState
			}),
			item: slot({ role: "listitem" }),
			link: slot({
				props: { page: "number" },
				role: (state) => state.getHref && state.disabled ? "link" : void 0,
				roles: ["link"],
				focus: "native",
				state: (state, { props }) => ({
					page: props.page,
					current: props.page === currentPage(state)
				}),
				attrs: (state, { props }) => {
					const current = props.page === currentPage(state);
					return {
						...partAttrs(state, props.page, state.disabled),
						"aria-current": current ? "page" : void 0,
						"data-current": current ? "" : void 0
					};
				},
				press: ({ api, props, store, el }, event) => api.internal.press("link", {
					page: props.page,
					disabled: store.get().disabled
				}, event, el)
			}),
			previous: stepSlot("previous"),
			next: stepSlot("next"),
			first: stepSlot("first"),
			last: stepSlot("last"),
			ellipsis: slot({ attrs: () => ({ "aria-hidden": "true" }) })
		};
	},
	agent: {
		actions: [
			"setPage",
			"next",
			"previous",
			"first",
			"last"
		],
		reveals: true
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/pagination.js
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(pagination, {
	root: "nav",
	list: "ul",
	item: "li",
	ellipsis: "span"
});
function useTag() {
	return useHandle(pagination).state.getHref ? "a" : "button";
}
var Pagination = parts.Root;
var PaginationList = parts.List;
var PaginationItem = parts.Item;
function PaginationLink({ page, children = page, ...props }) {
	return usePart(pagination, "link", {
		page,
		id: String(page)
	}, {
		...props,
		children
	}, useTag());
}
function useStep(name, props) {
	return usePart(pagination, name, {}, props, useTag());
}
function PaginationPrevious(props) {
	return useStep("previous", props);
}
function PaginationNext(props) {
	return useStep("next", props);
}
function PaginationFirst(props) {
	return useStep("first", props);
}
function PaginationLast(props) {
	return useStep("last", props);
}
function PaginationEllipsis({ children = "…", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Ellipsis, {
		...props,
		children
	});
}
//#endregion
export { Pagination, PaginationEllipsis, PaginationFirst, PaginationItem, PaginationLast, PaginationLink, PaginationList, PaginationNext, PaginationPrevious, createPaginationController, paginationRange };

//# sourceMappingURL=@ui-sdk_react_pagination.js.map