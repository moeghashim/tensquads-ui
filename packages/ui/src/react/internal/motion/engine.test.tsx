import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { animateLayout, morphElement, stopLayoutMotion } from "./layout.js";
import { animateSpring, SPRING_PRESETS, stepSpring } from "./spring.js";
import { useAutoHeight } from "./useAutoHeight.js";
import { useDragDismiss } from "./useDragDismiss.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

function clock() {
	let time = 0;
	let id = 0;
	const frames = new Map<number, FrameRequestCallback>();
	vi.spyOn(performance, "now").mockImplementation(() => time);
	vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
		frames.set(++id, callback);
		return id;
	});
	vi.stubGlobal("cancelAnimationFrame", (key: number) => frames.delete(key));
	function advance(ms = 16) {
		time += ms;
		const pending = [...frames.values()];
		frames.clear();
		for (const callback of pending) callback(time);
	}
	function settle() {
		for (let i = 0; i < 120 && frames.size; i++) advance();
		expect(frames.size).toBe(0);
	}
	return { advance, settle, frames };
}

describe("spring", () => {
	it.each([
		["snappy", 428],
		["smooth", 544],
		["bouncy", 716],
		["gentle", 636],
	] as const)("matches the %s token's settling time", (preset, duration) => {
		let x = 0,
			v = 0,
			peak = 0,
			ms = 0;
		while (ms < 1000 && (Math.abs(x - 1) > 0.001 || Math.abs(v) > 0.01)) {
			[x, v] = stepSpring(SPRING_PRESETS[preset], x, v, 1, 0.004);
			peak = Math.max(peak, x);
			ms += 4;
		}
		expect(ms).toBe(duration);
		if (preset === "bouncy") expect(peak).toBeGreaterThan(1.1);
	});
	it("carries velocity through a reversal and settles exactly once", () => {
		const { advance, settle } = clock();
		const onUpdate = vi.fn();
		const onComplete = vi.fn();
		const spring = animateSpring({ from: 0, to: 100, velocity: 50, onUpdate, onComplete });
		advance(8);
		const first = stepSpring(SPRING_PRESETS.smooth, 0, 50, 100, 0.008);
		expect(onUpdate).toHaveBeenLastCalledWith(...first);
		spring.setTarget(-10);
		advance(8);
		expect(onUpdate).toHaveBeenLastCalledWith(...stepSpring(SPRING_PRESETS.smooth, ...first, -10, 0.008));
		settle();
		expect(onUpdate).toHaveBeenLastCalledWith(-10, 0);
		expect(onComplete).toHaveBeenCalledOnce();
	});
	it("cancels without completing or restarting", () => {
		const { frames } = clock();
		const onComplete = vi.fn();
		const spring = animateSpring({ from: 0, to: 1, onUpdate: vi.fn(), onComplete });
		spring.cancel();
		spring.setTarget(2);
		expect(frames.size).toBe(0);
		expect(onComplete).not.toHaveBeenCalled();
	});
	it("settles on the next frame when system motion changes", () => {
		const { advance, frames } = clock();
		const onUpdate = vi.fn();
		animateSpring({ from: 0, to: 1, onUpdate });
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		advance();
		expect(onUpdate).toHaveBeenCalledWith(1, 0);
		expect(frames.size).toBe(0);
	});
});

function Height() {
	const { outerRef, innerRef } = useAutoHeight();
	return (
		<div ref={outerRef}>
			<div ref={innerRef} />
		</div>
	);
}

it("freezes, retargets and releases auto height, including reduced motion and unmount", () => {
	const { advance, settle, frames } = clock();
	let height = 40;
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => height);
	let resize!: () => void;
	const disconnect = vi.fn();
	vi.stubGlobal(
		"ResizeObserver",
		class {
			constructor(callback: () => void) {
				resize = callback;
			}
			observe() {}
			disconnect = disconnect;
		},
	);
	const { container, unmount } = render(<Height />);
	const outer = container.firstElementChild as HTMLElement;
	resize();
	expect(outer.style.blockSize).toBe("");
	height = 120;
	resize();
	expect(outer.style.blockSize).toBe("40px");
	expect(outer.style.overflow).toBe("clip");
	advance();
	const current = parseFloat(outer.style.blockSize);
	expect(current).toBeGreaterThan(40);
	height = 0;
	resize();
	expect(parseFloat(outer.style.blockSize)).toBe(current);
	advance(4);
	expect(parseFloat(outer.style.blockSize)).toBeGreaterThan(current);
	settle();
	expect(outer.style.blockSize).toBe("");
	expect(outer.style.overflow).toBe("");
	container.dataset.tsMotionReduced = "";
	height = 45;
	resize();
	expect(frames.size).toBe(0);
	expect(outer.style.blockSize).toBe("");
	delete container.dataset.tsMotionReduced;
	height = 80;
	resize();
	unmount();
	expect(disconnect).toHaveBeenCalledOnce();
	expect(frames.size).toBe(0);
	expect(outer.style.overflow).toBe("");
});

function gesture(direction: "ltr" | "rtl" = "ltr", axis: "inline" | "block" = "inline") {
	const timer = clock();
	const onDismiss = vi.fn();
	function Sheet() {
		const props = useDragDismiss({ axis, onDismiss });
		return <div {...props} style={{ ...props.style, direction }} />;
	}
	const { container } = render(<Sheet />);
	const element = container.firstElementChild as HTMLElement;
	Object.assign(element, {
		setPointerCapture: vi.fn(),
		hasPointerCapture: () => true,
		releasePointerCapture: vi.fn(),
	});
	Object.defineProperties(element, { offsetWidth: { value: 200 }, offsetHeight: { value: 100 } });
	function send(type: string, point: number, time: number) {
		const event = new PointerEvent(type, {
			bubbles: true,
			pointerId: 7,
			isPrimary: true,
			clientX: axis === "inline" ? point : 0,
			clientY: axis === "block" ? point : 0,
		});
		Object.defineProperty(event, "timeStamp", { value: time });
		fireEvent(element, event);
	}
	send("pointerdown", 0, 0);
	expect(element.setPointerCapture).toHaveBeenCalledWith(7);
	return { ...timer, send, element, onDismiss };
}

describe("drag dismissal", () => {
	it.each([
		["ltr", 1],
		["rtl", -1],
	] as const)("throws a short flick toward inline end in %s", (dir, sign) => {
		const { send, element, onDismiss, advance, settle } = gesture(dir);
		send("pointermove", sign * 20, 20);
		send("pointerup", sign * 20, 25);
		expect(element.releasePointerCapture).toHaveBeenCalledWith(7);
		expect(onDismiss).not.toHaveBeenCalled();
		advance();
		expect(sign * parseFloat(element.style.translate)).toBeGreaterThan(20);
		settle();
		expect(onDismiss).toHaveBeenCalledOnce();
	});
	it("resists overscroll, snaps back and ignores stale velocity", () => {
		const { send, element, onDismiss, settle } = gesture();
		send("pointermove", -100, 100);
		expect(element.style.translate).toBe("-30px");
		send("pointerup", -100, 200);
		settle();
		expect(element.style.translate).toBe("");
		send("pointerdown", 0, 300);
		send("pointermove", 20, 310);
		send("pointerup", 20, 500);
		settle();
		expect(onDismiss).not.toHaveBeenCalled();
	});
	it("cancels a vertical drag and dismisses by distance without flight under reduced motion", () => {
		const { send, element, onDismiss, frames } = gesture("rtl", "block");
		element.dataset.tsMotionReduced = "";
		send("pointermove", 50, 200);
		expect(element.style.translate).toBe("0px 50px");
		send("pointercancel", 50, 205);
		expect(element.style.translate).toBe("");
		expect(onDismiss).not.toHaveBeenCalled();
		send("pointerdown", 0, 300);
		send("pointermove", 50, 500);
		send("pointerup", 50, 510);
		expect(onDismiss).toHaveBeenCalledOnce();
		expect(frames.size).toBe(0);
	});
});

describe("shared layout", () => {
	it("measures the in-flight source before cancellation and measures the replacement after", () => {
		const source = document.createElement("div");
		const { container: target } = render(<div />);
		target.style.setProperty("--ts-duration-spring-smooth", "544ms");
		target.style.setProperty("--ts-spring-smooth", "linear(0, 1)");
		source.getBoundingClientRect = () => new DOMRect(0, 0, 20, 20);
		let x = 100;
		target.getBoundingClientRect = () => new DOMRect(x, 0, 100, 100);
		const cancel = vi.fn(() => {
			x = 100;
		});
		const animate = vi.fn(() => ({ cancel, finished: new Promise<void>(() => {}) }));
		Object.assign(target, { animate });
		morphElement(source, () => target);
		expect(animate).toHaveBeenCalledWith(
			[
				{ transform: "translate(-100px, 0px) scale(0.2, 0.2)", transformOrigin: "0 0" },
				{ transform: "none", transformOrigin: "0 0" },
			],
			{ duration: 544, easing: "linear(0, 1)" },
		);
		x = 45;
		morphElement(target, () => target);
		expect(cancel).toHaveBeenCalledOnce();
		expect(animate).toHaveBeenLastCalledWith(
			[
				{ transform: "translate(-55px, 0px) scale(1, 1)", transformOrigin: "0 0" },
				{ transform: "none", transformOrigin: "0 0" },
			],
			expect.anything(),
		);
		stopLayoutMotion(target);
		expect(cancel).toHaveBeenCalledTimes(2);
	});

	it.each([true, false])("uses keyed FLIP with scoped reduction %s", (reduced) => {
		const scope = document.implementation.createHTMLDocument().createElement("div");
		const child = document.createElement("div");
		child.dataset.tsLayoutKey = "pill";
		scope.append(child);
		if (reduced) scope.dataset.tsMotionReduced = "";
		let x = 0;
		Object.defineProperties(child, {
			offsetLeft: { get: () => x },
			offsetWidth: { value: 50 },
			offsetHeight: { value: 20 },
		});
		const animate = vi.fn(() => ({ cancel: vi.fn(), finished: Promise.resolve() }));
		Object.assign(child, { animate });
		const native = vi.fn();
		Object.defineProperty(scope.ownerDocument, "startViewTransition", { configurable: true, value: native });
		animateLayout(
			scope,
			() => {
				x = 80;
			},
			false,
			!reduced,
		);

		expect(native).not.toHaveBeenCalled();
		expect(animate).toHaveBeenCalledWith(
			reduced
				? [{ opacity: 0 }, { opacity: 1 }]
				: [
						{ transform: "translate(-80px, 0px) scale(1, 1)", transformOrigin: "0 0" },
						{ transform: "none", transformOrigin: "0 0" },
					],
			expect.anything(),
		);
	});
});
