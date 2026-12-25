import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCamera } from "./camera.js";
import { destination } from "./geo.js";
import { useGestures } from "./gestures.js";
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

	it.each([
		{ factor: 2, expected: "4" },
		{ factor: 0.5, expected: "0.25" },
	])("accumulates two rapid $factor× zoom commands", ({ factor, expected }) => {
		const { result, node, finish } = setup();
		act(() => {
			result.current.zoom(factor, { duration: 300 });
			result.current.zoom(factor, { duration: 300 });
		});
		finish();
		expect(node.dataset.zoom).toBe(expected);
	});

	it("pans from the displayed frame during a button zoom", () => {
		const { result, node, finish } = setup();
		act(() => {
			result.current.zoom(2, { duration: 300 });
			result.current.zoom(1, { pan: [10, 20] });
		});
		finish();
		expect(node.dataset.zoom).toBe("1");
		expect(node).toHaveAttribute("data-moved");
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

	it("resets plain ground only when the fit changes", () => {
		const { result, node, rerender, finish } = setup(false);
		act(() => result.current.reveal([3, -3]));
		finish();
		rerender({ fit: { ...NEAR } });
		expect(node).toHaveAttribute("data-moved");
		rerender({ fit: WIDE });
		finish();
		expect(node).not.toHaveAttribute("data-moved");
	});

	it.each(["zoom", "status", "credit"])("centers a pin covered by the %s but leaves a clear pin alone", (part) => {
		const { result, node, finish } = setup();
		const control = document.createElement("div");
		control.className = `ts-area-map__${part}`;
		control.textContent = part;
		node.append(control);
		control.getBoundingClientRect = () => new DOMRect(30, 30, 40, 40);
		act(() => {
			result.current.zoom(1, { pan: [300, -170] });
			result.current.reveal([0, 0]);
		});
		expect(frames).toHaveLength(0);
		act(() => {
			result.current.zoom(1, { pan: [-600, 0] });
			result.current.reveal([0, 0]);
		});
		finish();
		expect(node).not.toHaveAttribute("data-moved");
	});

	it("centers a pin in the edge margin on both axes", () => {
		const { result, node, finish } = setup();
		act(() => {
			result.current.zoom(1, { pan: [340, 60] });
			result.current.reveal([0, 0]);
		});
		finish();
		expect(node).not.toHaveAttribute("data-moved");
	});

	it("lets a flight finish through stationary presses and interrupts it on a drag", () => {
		const { result, node, finish } = setup();
		const stage = { current: node };
		renderHook(() => useGestures(stage, result.current, true));
		const mouse = (type: string, clientX = 0) =>
			node.dispatchEvent(new PointerEvent(type, { pointerType: "mouse", clientX }));
		const touches = [
			{ clientX: 10, clientY: 20 },
			{ clientX: 60, clientY: 20 },
		];
		act(() => {
			result.current.fly(400);
			mouse("pointerdown");
			mouse("pointermove", 1);
			mouse("pointerup");
			for (const type of ["touchstart", "touchmove", "touchend"]) {
				node.dispatchEvent(Object.assign(new Event(type), { touches: type === "touchend" ? [] : touches }));
			}
		});
		finish();
		expect(node).not.toHaveAttribute("data-moved");
		act(() => {
			result.current.fly(400);
			mouse("pointerdown");
			mouse("pointermove", 20);
			mouse("pointerup");
		});
		finish();
		expect(node).toHaveAttribute("data-moved");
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
