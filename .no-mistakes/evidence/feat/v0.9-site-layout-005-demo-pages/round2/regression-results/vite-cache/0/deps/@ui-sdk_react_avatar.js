"use client";
import "./jsx-runtime-BvRwSEMA.js";
import { g as resolveSource, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { n as on } from "./events-BafrhMsG.js";
import { t as changeFrom } from "./change-zA2AoK4W.js";
import { t as css } from "./inline-style-BikSWEpC.js";
import { n as createParts } from "./use-primitive-ByaYthYR.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/avatar/image-status.js
function imageStatus(img, hasSource) {
	if (!hasSource) return "error";
	if (!img.complete) return "loading";
	return img.naturalWidth > 0 ? "loaded" : "error";
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/avatar/avatar.js
var hiddenImageStyle = css({
	position: "absolute",
	width: "1px",
	height: "1px",
	opacity: 0,
	"pointer-events": "none"
});
function statusAttrs(state) {
	return { "data-loading-status": state.loadingStatus };
}
function hasSource(img) {
	return !!(img.getAttribute("src") || img.getAttribute("srcset"));
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/avatar.js
var parts = createParts(/* @__PURE__ */ definePrimitive({
	name: "avatar",
	options: {
		onLoadingStatusChange: "callback",
		fallbackDelay: "number"
	},
	state: (_options) => ({
		loadingStatus: "idle",
		delayElapsed: false
	}),
	controlled: [],
	api: (context) => {
		const { store, props, element, options } = context;
		const change = changeFrom(context, (reason) => resolveSource(reason));
		const report = (status, reason, event) => change("loadingStatus", status, {
			reason,
			event
		});
		const startLoading = () => {
			if (store.get().loadingStatus !== "loaded") report("loading", "src-change");
		};
		return { internal: {
			watchImage(img) {
				const check = () => {
					const status = imageStatus(img, hasSource(img));
					if (status === "loading") startLoading();
					else report(status, status === "loaded" ? "image-load" : "image-error");
				};
				check();
				const observer = new MutationObserver(check);
				observer.observe(img, { attributeFilter: [
					"src",
					"srcset",
					"sizes",
					"crossorigin"
				] });
				const cleanups = [
					on(img, "load", (event) => report("loaded", "image-load", event)),
					on(img, "error", (event) => report("error", "image-error", event)),
					() => observer.disconnect()
				];
				return () => {
					cleanups.forEach((cleanup) => cleanup());
					queueMicrotask(() => {
						if (!element("image")) report("idle", "src-change");
					});
				};
			},
			watchImageRemoval(root) {
				const observer = new MutationObserver(() => {
					if (store.get().loadingStatus !== "idle" && !element("image")) report("idle", "src-change");
				});
				observer.observe(root, {
					childList: true,
					subtree: true
				});
				return () => observer.disconnect();
			},
			startDelay() {
				let timer;
				let active = true;
				queueMicrotask(() => {
					if (!active) return;
					const delay = props("fallback")?.delay ?? options().fallbackDelay ?? 0;
					if (delay > 0) timer = setTimeout(() => store.set({ delayElapsed: true }), delay);
				});
				return () => {
					active = false;
					clearTimeout(timer);
				};
			}
		} };
	},
	slots: (slot) => ({
		root: slot({
			state: (state) => ({ loadingStatus: state.loadingStatus }),
			attrs: statusAttrs,
			bind: (el, { api }) => {
				const cleanups = [api.internal.startDelay(), api.internal.watchImageRemoval(el)];
				return () => cleanups.forEach((cleanup) => cleanup());
			}
		}),
		image: slot({
			state: (state) => ({ loadingStatus: state.loadingStatus }),
			attrs: (state) => ({
				...statusAttrs(state),
				"aria-hidden": state.loadingStatus === "loaded" ? void 0 : "true",
				style: state.loadingStatus === "loaded" ? void 0 : hiddenImageStyle
			}),
			bind: (el, { api }) => api.internal.watchImage(el)
		}),
		fallback: slot({
			props: { delay: "number" },
			present: (state, { props }) => state.loadingStatus !== "loaded" && (!(props.delay && props.delay > 0) || state.delayElapsed),
			state: (state) => ({ loadingStatus: state.loadingStatus }),
			attrs: statusAttrs
		})
	})
}), {
	root: "span",
	image: "img",
	fallback: "span"
});
var Avatar = parts.Root;
var AvatarImage = parts.Image;
var AvatarFallback = parts.Fallback;
//#endregion
export { Avatar, AvatarFallback, AvatarImage };

//# sourceMappingURL=@ui-sdk_react_avatar.js.map