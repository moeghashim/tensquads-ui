// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { settleStageTransition, transitionStage } from "./stage-transition.js";

let reducedMotion = false;

beforeEach(() => {
	reducedMotion = false;
	vi.stubGlobal("matchMedia", (query: string) => ({
		matches: query.includes("prefers-reduced-motion") && reducedMotion,
		addEventListener() {},
		removeEventListener() {},
	}));
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	Reflect.deleteProperty(document, "startViewTransition");
	Reflect.deleteProperty(document, "elementFromPoint");
});

interface FakeTransition {
	readonly update: () => void;
	readonly rejectReady: () => void;
	readonly skipTransition: ReturnType<typeof vi.fn>;
	readonly finish: () => void;
}

/** A View Transitions stand-in: the test decides when the update callback and the end happen. */
function stubViewTransitions(): FakeTransition[] {
	const runs: FakeTransition[] = [];
	Object.assign(document, {
		startViewTransition: (update: () => void) => {
			let resolveReady = () => {};
			let rejectReady = () => {};
			const ready = new Promise<void>((resolve, reject) => {
				resolveReady = resolve;
				rejectReady = () => reject(new Error("capture failed"));
			});
			let finish = () => {};
			const finished = new Promise<void>((resolve) => {
				finish = () => {
					resolveReady();
					resolve();
				};
			});
			const skipTransition = vi.fn(() => {
				rejectReady();
				finish();
			});
			runs.push({ update, rejectReady, skipTransition, finish });
			return { ready, finished, updateCallbackDone: finished, skipTransition };
		},
	});
	return runs;
}

let change: (value: string) => void;

function Demo() {
	const [value, setValue] = useState("one");
	change = setValue;
	return (
		<div className="ob-shell" dir="ltr">
			<div className="ob-workspace">
				<div className="ob-work-content">{value}</div>
			</div>
		</div>
	);
}

function setup() {
	const { container } = render(<Demo />);
	const shell = container.querySelector(".ob-shell") as HTMLElement;
	const work = container.querySelector(".ob-work-content") as HTMLElement;
	const go = (value: string, motion: "forward" | "back" = "forward") =>
		act(() => transitionStage(shell, motion, () => change(value)));
	return { shell, work, go };
}

const names = (work: HTMLElement) => work.style.getPropertyValue("view-transition-name");

describe("transitionStage", () => {
	test.each([
		["release on the control", "pointerup", 15, 1],
		["drag onto the card", "pointerup", 60, 0],
		["cancel the press", "pointercancel", 10, 0],
	] as const)("forwarded press: %s", async (_, end, x, clicks) => {
		const runs = stubViewTransitions();
		const { work, go } = setup();
		go("two");
		await act(async () => runs[0]?.update());
		const button = document.createElement("button");
		button.textContent = "Publish";
		work.append(button);
		const publish = vi.fn();
		button.addEventListener("click", publish);
		work.getBoundingClientRect = () => new DOMRect(0, 0, 100, 50);
		Object.assign(document, { elementFromPoint: (left: number) => (left < 40 ? button : work) });
		const send = (type: string, clientX: number) => {
			work.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX, clientY: 10 }));
		};
		send("pointerdown", 10);
		send(end, x);
		if (end === "pointercancel") send("pointerup", x);
		send("click", x);
		send("click", 10);
		expect(publish).toHaveBeenCalledTimes(clicks);
	});

	test("with the API, names the parts for the change and removes every name and attribute at the end", async () => {
		const runs = stubViewTransitions();
		const { shell, work, go } = setup();
		go("two");
		expect(screen.getByText("one")).toBeInTheDocument();
		expect(names(work)).toBe("ob-work");
		expect(document.documentElement).toHaveAttribute("data-ob-transition", "forward");
		await act(async () => runs[0]?.update());
		expect(screen.getByText("two")).toBeInTheDocument();
		await act(async () => runs[0]?.finish());
		expect(names(work)).toBe("");
		expect(document.documentElement).not.toHaveAttribute("data-ob-transition");
		expect(document.documentElement).not.toHaveAttribute("data-ob-dir");
		expect(shell).not.toHaveAttribute("data-ob-arrive");
	});

	test("without the API, applies the change at once and leaves no attribute", () => {
		const { shell, work, go } = setup();
		go("two");
		expect(screen.getByText("two")).toBeInTheDocument();
		expect(names(work)).toBe("");
		expect(shell).not.toHaveAttribute("data-ob-arrive");
	});

	test.each(["the media query", "the attribute"])("with reduced motion from %s, starts no transition", (source) => {
		const runs = stubViewTransitions();
		const { shell, go } = setup();
		if (source === "the media query") reducedMotion = true;
		else shell.setAttribute("data-ts-motion-reduced", "");
		go("two");
		expect(runs).toHaveLength(0);
		expect(screen.getByText("two")).toBeInTheDocument();
	});

	test.each(["before", "after"])("a capture failure %s the update commits once and starts CSS", async (when) => {
		const runs = stubViewTransitions();
		const { shell, work } = setup();
		const update = vi.fn(() => change("two"));
		const arrivals: string[] = [];
		Object.assign(work.parentElement as HTMLElement, {
			getAnimations: () => {
				if (!document.documentElement.hasAttribute("data-ob-transition")) {
					arrivals.push(shell.dataset.obArrive ?? "");
				}
				return [];
			},
		});
		act(() => transitionStage(shell, "forward", update));
		if (when === "after") await act(async () => runs[0]?.update());
		await act(async () => runs[0]?.rejectReady());
		expect(work).toHaveTextContent("two");
		expect(names(work)).toBe("");
		expect(arrivals).toEqual(["forward"]);
		if (when === "before") await act(async () => runs[0]?.update());
		await act(async () => runs[0]?.finish());
		expect(update).toHaveBeenCalledOnce();
		expect(shell).not.toHaveAttribute("data-ob-arrive");
	});

	test("a second change during the first applies both in order and ends the first motion", async () => {
		const runs = stubViewTransitions();
		const { shell, work, go } = setup();
		go("two");
		go("three", "back");
		const animations = vi.fn(() => []);
		Object.assign(work.parentElement as HTMLElement, { getAnimations: animations });
		await act(async () => runs[0]?.update());
		expect(animations).not.toHaveBeenCalled();
		expect(shell).not.toHaveAttribute("data-ob-arrive");
		expect(screen.getByText("two")).toBeInTheDocument();
		expect(runs[0]?.skipTransition).toHaveBeenCalledOnce();
		await act(async () => runs[1]?.update());
		expect(screen.getByText("three")).toBeInTheDocument();
		expect(document.documentElement).toHaveAttribute("data-ob-transition", "back");
		await act(async () => runs[1]?.finish());
		expect(names(work)).toBe("");
		expect(document.documentElement).not.toHaveAttribute("data-ob-transition");
	});

	test("settling applies a waiting change before a handler reads state", () => {
		stubViewTransitions();
		const { shell, go } = setup();
		go("two");
		act(() => settleStageTransition(shell));
		expect(screen.getByText("two")).toBeInTheDocument();
		expect(document.documentElement).not.toHaveAttribute("data-ob-transition");
	});

	test("an API that throws applies the change at once", () => {
		Object.assign(document, {
			startViewTransition: () => {
				throw new Error("busy");
			},
		});
		const { work, go } = setup();
		go("two");
		expect(screen.getByText("two")).toBeInTheDocument();
		expect(names(work)).toBe("");
		expect(document.documentElement).not.toHaveAttribute("data-ob-transition");
	});
});
