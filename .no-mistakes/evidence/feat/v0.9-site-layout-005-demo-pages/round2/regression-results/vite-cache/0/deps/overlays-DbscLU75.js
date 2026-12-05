import "./part-hGjkjwsP.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/page/overlays/overlays.js
var count = 0;
function createOverlays() {
	let entries = [];
	const listeners = /* @__PURE__ */ new Set();
	let hosts = 0;
	const notify = () => listeners.forEach((listener) => listener());
	function unmount(id) {
		const next = entries.filter((entry) => entry.id !== id);
		if (next.length === entries.length) return;
		entries = next;
		notify();
	}
	return {
		mount(type, data, rendered) {
			const id = `${type}-${++count}`;
			entries = [...entries, {
				id,
				type,
				data
			}];
			notify();
			return id;
		},
		unmount,
		entries: () => entries,
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		attachHost() {
			hosts++;
			let attached = true;
			return () => {
				if (attached) hosts--;
				attached = false;
			};
		},
		hasHost: () => hosts > 0
	};
}
var overlays = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.overlays@1")] ??= createOverlays();
//#endregion
export { overlays as t };

//# sourceMappingURL=overlays-DbscLU75.js.map