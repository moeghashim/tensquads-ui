import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCamera } from "./camera.js";
import { destination } from "./geo.js";
import { type Fit, fitPoints } from "./project.js";

const SPOT = { lat: 24.6935, lng: 46.685 };
const NEAR = fitPoints([SPOT, destination(SPOT, 300, 0.4)]);
const WIDE = fitPoints([SPOT, destination(SPOT, 300, 0.4), destination(SPOT, 120, 3)]);
const PADDING = { x: 32, top: 56, bottom: 56 };

let frames: FrameRequestCallback[] = [];

beforeEach(() => {
	frames = [];
	vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
	vi.stubGlobal("cancelAnimationFrame", () => {
		frames = [];
	});
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

function setup(withStreets = true) {
	const node = document.createElement("div");
	Object.defineProperties(node, {
		clientWidth: { value: 700, configurable: true },
		clientHeight: { value: 440, configurable: true },
	});
	const refs = {
		stage: { current: node },
		shapes: { current: null },
		streets: { current: withStreets ? { resize: vi.fn(), jumpTo: vi.fn(), redraw: vi.fn() } : null },
	};
	const hook = renderHook(({ fit }: { fit: Fit }) => useCamera({ fit, padding: PADDING, ...refs }), {
		initialProps: { fit: NEAR },
	});
	const view = () => ["--ts-map-k", "--ts-map-tx", "--ts-map-ty"].map((name) => node.style.getPropertyValue(name));
	/** Runs the frames of a move to its end. */
	const finish = () => {
		for (let time = 0; frames.length > 0; time += 500) {
			const due = frames;
			frames = [];
			act(() => {
				for (const frame of due) frame(time);
			});
		}
	};
	return { ...hook, node, view, finish };
}

describe("the camera with a new fit", () => {
	it("starts from the view that shows now and eases to the start view", () => {
		const { rerender, node, finish } = setup();
		rerender({ fit: WIDE });
		expect(Number(node.dataset.zoom)).toBeGreaterThan(1);
		finish();
		expect(node.dataset.zoom).toBe("1");
		expect(node).not.toHaveAttribute("data-moved");
	});

	it("does not move for a reader who has moved the map", () => {
		const { result, rerender, node, view } = setup();
		act(() => result.current.zoom(2, { pan: [40, 0] }));
		const zoom = result.current.camera().zoom;
		const center = result.current.camera().center;
		rerender({ fit: WIDE });
		expect(frames).toEqual([]);
		expect(node).toHaveAttribute("data-moved");
		expect(result.current.camera().zoom).toBeCloseTo(zoom, 6);
		expect(result.current.camera().center[0]).toBeCloseTo(center[0], 6);
		expect(result.current.camera().center[1]).toBeCloseTo(center[1], 6);
		const after = view();
		rerender({ fit: { ...WIDE } });
		expect(view()).toEqual(after);
	});

	it("keeps the last focused pin visible when focus reverses before the first move ends", () => {
		const { result, finish, node, view } = setup();
		act(() => {
			result.current.zoom(8);
			result.current.reveal([0.5, -0.5]);
			result.current.reveal([0, 0]);
		});
		finish();
		const [, tx, ty] = view();
		expect(Math.abs(Number.parseFloat(tx!))).toBeLessThan(node.clientWidth / 2);
		expect(Math.abs(Number.parseFloat(ty!))).toBeLessThan(node.clientHeight / 2);
	});

	it.each([0.01, 100])("keeps carried scale during a pan after a %s× change of span", (factor) => {
		const { result, rerender } = setup();
		act(() => result.current.zoom(2));
		rerender({ fit: { ...NEAR, spanX: NEAR.spanX * factor } });
		const zoom = result.current.camera().zoom;
		act(() => result.current.zoom(1, { pan: [20, -40] }));
		expect(result.current.camera().zoom).toBeCloseTo(zoom);
		act(() => result.current.zoom(factor > 1 ? 2 : 0.5));
		expect(result.current.camera().zoom).toBeCloseTo(zoom);
		act(() => result.current.zoom(factor > 1 ? 0.5 : 2));
		expect(result.current.camera().zoom).toBeCloseTo(zoom + (factor > 1 ? -1 : 1));
	});

	it.each([
		{ frame: "same", fit: NEAR },
		{ frame: "new", fit: WIDE },
	])("returns plain ground to the start with the $frame framing after the revealed pin disappears", ({ fit }) => {
		const { result, node, rerender, finish } = setup(false);
		const pin = document.createElement("button");
		node.append(pin);
		document.body.append(node);
		try {
			pin.focus();
			act(() => result.current.reveal([3, -3]));
			finish();
			rerender({ fit: { ...NEAR } });
			expect(node).toHaveAttribute("data-moved");
			pin.remove();
			rerender({ fit: { ...fit } });
			finish();
			expect(node).not.toHaveAttribute("data-moved");
		} finally {
			node.remove();
		}
	});

	it("discards the old pan when the map empties and places return", () => {
		const { result, rerender, node } = setup();
		act(() => result.current.zoom(2, { pan: [40, 0] }));
		rerender({ fit: fitPoints([]) });
		rerender({ fit: WIDE });
		expect(node).not.toHaveAttribute("data-moved");
		expect(result.current.camera().center[0]).toBeCloseTo(SPOT.lng, 1);
	});

	it.each([0, 300])("keeps the target ground through resize and refit after a %i ms move", (duration) => {
		let resize = () => {};
		vi.stubGlobal(
			"ResizeObserver",
			class {
				constructor(callback: () => void) {
					resize = callback;
				}
				observe() {}
				disconnect() {}
			},
		);
		const { result, node, rerender, finish } = setup();
		act(() => result.current.zoom(2, { pan: [100, -60] }));
		const center = result.current.camera().center;
		act(() => {
			result.current.home();
			result.current.zoom(2, { pan: [100, -60], duration });
			for (const [width, height] of [
				[700, 0],
				[0, 440],
				[0, 0],
			]) {
				const before = result.current.camera();
				Object.defineProperties(node, { clientWidth: { value: width }, clientHeight: { value: height } });
				resize();
				expect(result.current.camera()).toEqual(before);
			}
			Object.defineProperties(node, { clientWidth: { value: 382 }, clientHeight: { value: 276 } });
			resize();
		});
		expect(frames).toHaveLength(0);
		rerender({ fit: WIDE });
		finish();
		expect(result.current.camera().center[0]).toBeCloseTo(center[0], 6);
		expect(result.current.camera().center[1]).toBeCloseTo(center[1], 6);
	});

	it("changes at once with reduced motion", () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		const { rerender, node } = setup();
		rerender({ fit: WIDE });
		expect(frames).toEqual([]);
		expect(node.dataset.zoom).toBe("1");
	});
});
