// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { RESEARCH_TICKS, researchDelay } from "./build-progress.js";
import { useFindingTravel } from "./finding-travel.js";
import { OnboardingDemo } from "./OnboardingDemo.js";

interface FakeAnimation {
	readonly animationName: string;
	readonly finished: Promise<void>;
	readonly cancel: () => void;
	readonly finish: () => void;
}

function fakeAnimation(animationName: string): FakeAnimation {
	let resolve = () => {};
	let reject = (_reason: unknown) => {};
	const finished = new Promise<void>((done, fail) => {
		resolve = done;
		reject = fail;
	});
	finished.catch(() => {});
	return {
		animationName,
		finished,
		cancel: vi.fn(() => reject(new DOMException("cancelled", "AbortError"))),
		finish: () => resolve(),
	};
}

const prototype = Element.prototype as unknown as Record<string, unknown>;
const saved = {
	animate: prototype.animate,
	getAnimations: prototype.getAnimations,
	getBoundingClientRect: prototype.getBoundingClientRect,
};
let animations: WeakMap<Element, FakeAnimation[]>;
let reduced = false;

/** A browser with the Web Animations API: each travelling copy gets a travel and a fade-out. */
function stubMotion() {
	animations = new WeakMap();
	prototype.animate = vi.fn();
	prototype.getAnimations = function (this: Element) {
		if (!this.classList.contains("ob-finding-copy") || !this.hasAttribute("data-travel")) return [];
		let list = animations.get(this);
		if (!list) {
			list = [fakeAnimation("ob-finding-travel"), fakeAnimation("ob-finding-out")];
			animations.set(this, list);
		}
		return list;
	};
	prototype.getBoundingClientRect = () => ({
		x: 10,
		y: 10,
		left: 10,
		top: 10,
		right: 110,
		bottom: 30,
		width: 100,
		height: 20,
		toJSON() {},
	});
}

function copies() {
	return document.querySelectorAll<HTMLElement>(".ob-finding-copy");
}

function travelOf(copy: Element, name: "ob-finding-travel" | "ob-finding-out") {
	const animation = animations.get(copy)?.find((item) => item.animationName === name);
	if (!animation) throw new Error(`no ${name} animation`);
	return animation;
}

async function finish(copy: Element, name: "ob-finding-travel" | "ob-finding-out") {
	await act(async () => {
		travelOf(copy, name).finish();
		await Promise.resolve();
	});
}

beforeEach(() => {
	reduced = false;
	vi.stubGlobal("matchMedia", (query: string) => ({
		matches: query.includes("prefers-reduced-motion") ? reduced : false,
		addEventListener() {},
		removeEventListener() {},
	}));
	vi.stubGlobal(
		"ResizeObserver",
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	);
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.scrollIntoView = () => {};
	Element.prototype.checkVisibility = () => true;
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.unstubAllGlobals();
	document.documentElement.removeAttribute("data-ts-motion-reduced");
	for (const [key, value] of Object.entries(saved)) {
		if (value === undefined) delete prototype[key];
		else prototype[key] = value;
	}
});

/** The template's markup, reduced to the rail chips and the stat tiles that the travel reads. */
function Harness({ live, landed }: { readonly live: boolean; readonly landed: readonly boolean[] }) {
	const shell = useRef<HTMLDivElement>(null);
	const travel = useFindingTravel(shell, live, landed);
	const chips = landed.filter(Boolean);
	return (
		<div ref={shell}>
			<div className="ob-rail">
				<ul>
					{chips.map((_, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: the chips are a fixed test list.
						<li key={index} className="ts-search-activity__chip" data-slot="search-activity-finding">
							{`finding ${index + 1}`}
						</li>
					))}
				</ul>
			</div>
			<div className="ob-work-content">
				<div className="ob-research-stats">
					{landed.map((flag, index) => {
						const shown = flag && !travel.held.has(index);
						return (
							<article
								// biome-ignore lint/suspicious/noArrayIndexKey: the tiles are a fixed test list.
								key={index}
								data-slot="stat-tile"
								data-testid={`tile-${index}`}
								data-landed={shown}
								data-arrived={shown && travel.arrived.has(index) ? "" : undefined}
							>
								<span className="ts-stat-tile__value">{shown ? String(index + 1) : "—"}</span>
							</article>
						);
					})}
				</div>
			</div>
		</div>
	);
}

const tile = (index: number) => screen.getByTestId(`tile-${index}`);

describe("travelling finding (D73)", () => {
	test("the copy keeps the chip's fractional layout width during its entrance", () => {
		stubMotion();
		const scene = (landed: boolean) => (
			<>
				<style>{".ob-rail .ts-search-activity__chip { inline-size: 96.4px; }"}</style>
				<Harness live landed={[landed]} />
			</>
		);
		const view = render(scene(false));
		view.rerender(scene(true));
		expect(copies()[0]?.style.inlineSize).toBe("96.4px");
	});

	test("the number of tile i lands only when the travel ends", async () => {
		stubMotion();
		const view = render(<Harness live landed={[false, false, false, false]} />);
		view.rerender(<Harness live landed={[true, false, false, false]} />);
		expect(tile(0)).toHaveAttribute("data-landed", "false");
		expect(within(tile(0)).getByText("—")).toBeInTheDocument();
		expect(copies()).toHaveLength(1);
		const copy = copies()[0] as HTMLElement;
		expect(copy).toHaveAttribute("aria-hidden", "true");
		expect(copy.inert).toBe(true);
		expect(copy).not.toHaveAttribute("data-slot");
		expect(copy).not.toHaveAttribute("tabindex");
		expect(copy).toHaveTextContent("finding 1");
		await finish(copy, "ob-finding-travel");
		expect(tile(0)).toHaveAttribute("data-landed", "true");
		expect(tile(0)).toHaveAttribute("data-arrived");
		// The copy fades at the tile and is removed when the fade ends.
		expect(copies()).toHaveLength(1);
		await finish(copy, "ob-finding-out");
		expect(copies()).toHaveLength(0);
	});

	test.each(["animationend", "animationcancel"])(
		"a settled number stays still after %s and motion changes",
		async (type) => {
			stubMotion();
			const view = render(<Harness live landed={[false, false]} />);
			view.rerender(<Harness live landed={[true, false]} />);
			await finish(copies()[0] as HTMLElement, "ob-finding-travel");
			expect(tile(0)).toHaveAttribute("data-arrived");
			const settle = (target: Element, animationName: string) => {
				act(() => {
					target.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { animationName }));
				});
			};
			settle(within(tile(0)).getByText("1"), "ob-stat-pop");
			expect(tile(0)).toHaveAttribute("data-stat-edge");
			settle(tile(0), "ob-stat-edge");
			expect(tile(0)).not.toHaveAttribute("data-stat-edge");
			expect(tile(0)).not.toHaveAttribute("data-arrived");
			view.rerender(<Harness live landed={[true, true]} />);
			await act(async () => {
				document.documentElement.setAttribute("data-ts-motion-reduced", "");
			});
			expect(tile(0)).not.toHaveAttribute("data-arrived");
			expect(tile(1)).toHaveTextContent("2");
			expect(tile(1)).not.toHaveAttribute("data-arrived");
			expect(tile(1)).not.toHaveAttribute("data-stat-edge");
			await act(async () => {
				document.documentElement.removeAttribute("data-ts-motion-reduced");
			});
			expect(tile(0)).not.toHaveAttribute("data-arrived");
			expect(tile(1)).not.toHaveAttribute("data-arrived");
		},
	);

	test("one copy travels for one finding, to its own tile", async () => {
		stubMotion();
		const view = render(<Harness live landed={[true, false, false, false]} />);
		view.rerender(<Harness live landed={[true, true, false, false]} />);
		expect(copies()).toHaveLength(1);
		expect(copies()[0]).toHaveTextContent("finding 2");
		expect(tile(0)).toHaveAttribute("data-landed", "true");
		expect(tile(1)).toHaveAttribute("data-landed", "false");
		await finish(copies()[0] as HTMLElement, "ob-finding-travel");
		expect(tile(1)).toHaveAttribute("data-landed", "true");
	});

	test("a finding present on the first render does not travel", () => {
		stubMotion();
		render(<Harness live landed={[true, true, false, false]} />);
		expect(copies()).toHaveLength(0);
		expect(tile(0)).toHaveAttribute("data-landed", "true");
		expect(tile(1)).toHaveAttribute("data-landed", "true");
		expect(tile(0)).not.toHaveAttribute("data-arrived");
	});

	test("reduced motion does not start a travel", () => {
		stubMotion();
		reduced = true;
		const view = render(<Harness live landed={[false, false, false, false]} />);
		view.rerender(<Harness live landed={[true, false, false, false]} />);
		expect(copies()).toHaveLength(0);
		expect(tile(0)).toHaveAttribute("data-landed", "true");
	});

	test("a chip or a tile out of view lands the number at once", () => {
		stubMotion();
		prototype.getBoundingClientRect = () => ({
			x: 0,
			y: 0,
			left: 0,
			top: 0,
			right: 0,
			bottom: 0,
			width: 0,
			height: 0,
		});
		const view = render(<Harness live landed={[false, false, false, false]} />);
		view.rerender(<Harness live landed={[true, false, false, false]} />);
		expect(copies()).toHaveLength(0);
		expect(tile(0)).toHaveAttribute("data-landed", "true");
	});

	test("external animation cancellation lands only the matching number and removes its copy", async () => {
		stubMotion();
		const view = render(<Harness live landed={[false, false]} />);
		view.rerender(<Harness live landed={[true, true]} />);
		const copy = copies()[0] as HTMLElement;
		await act(async () => travelOf(copy, "ob-finding-travel").cancel());
		expect(copy.isConnected).toBe(false);
		expect(tile(0)).toHaveTextContent("1");
		expect(tile(1)).toHaveTextContent("—");
		expect(copies()).toHaveLength(1);
	});

	test.each(["resize", "scroll"])("%s lands all travelling numbers and removes the copies", (event) => {
		stubMotion();
		const view = render(<Harness live landed={[false, false]} />);
		view.rerender(<Harness live landed={[true, true]} />);
		expect(copies()).toHaveLength(2);
		const target = event === "resize" ? window : screen.getByRole("list");
		act(() => {
			target.dispatchEvent(new Event(event));
		});
		expect(copies()).toHaveLength(0);
		expect(tile(0)).toHaveTextContent("1");
		expect(tile(1)).toHaveTextContent("2");
	});

	test("a travel cancelled by the end of the live run lands the number and removes the copy", () => {
		stubMotion();
		const view = render(<Harness live landed={[false, false, false, false]} />);
		view.rerender(<Harness live landed={[true, false, false, false]} />);
		const copy = copies()[0] as HTMLElement;
		view.rerender(<Harness live={false} landed={[true, false, false, false]} />);
		expect(travelOf(copy, "ob-finding-travel").cancel).toHaveBeenCalled();
		expect(copies()).toHaveLength(0);
		expect(tile(0)).toHaveAttribute("data-landed", "true");
	});

	test("a travel cancelled by a change of the motion preference lands the number at once", async () => {
		stubMotion();
		const view = render(<Harness live landed={[false, false, false, false]} />);
		view.rerender(<Harness live landed={[true, false, false, false]} />);
		expect(copies()).toHaveLength(1);
		await act(async () => {
			document.documentElement.setAttribute("data-ts-motion-reduced", "");
			await Promise.resolve();
		});
		expect(copies()).toHaveLength(0);
		expect(tile(0)).toHaveAttribute("data-landed", "true");
	});

	test("reduced motion clears an active pop and edge without waiting for animation events", async () => {
		stubMotion();
		const view = render(<Harness live landed={[false]} />);
		view.rerender(<Harness live landed={[true]} />);
		await finish(copies()[0] as HTMLElement, "ob-finding-travel");
		expect(tile(0)).toHaveAttribute("data-arrived");
		expect(tile(0)).toHaveAttribute("data-stat-edge");
		await act(async () => {
			document.documentElement.setAttribute("data-ts-motion-reduced", "");
		});
		expect(tile(0)).toHaveTextContent("1");
		expect(tile(0)).not.toHaveAttribute("data-arrived");
		expect(tile(0)).not.toHaveAttribute("data-stat-edge");
	});

	test("unmount removes a travelling copy", () => {
		stubMotion();
		const view = render(<Harness live landed={[false, false, false, false]} />);
		view.rerender(<Harness live landed={[true, false, false, false]} />);
		const copy = copies()[0] as HTMLElement;
		view.unmount();
		expect(copy.isConnected).toBe(false);
	});

	test("in the template, a stat tile waits for its travel while the feed and the panel do not", async () => {
		stubMotion();
		vi.useFakeTimers();
		const { container } = render(
			<OnboardingDemo initialStage="market" initialPath="burgers" initialResearchPhase="live" />,
		);
		const findings = () => container.querySelectorAll('.ob-rail [data-slot="search-activity-finding"]').length;
		const landed = () => container.querySelectorAll('[data-landed="true"]').length;
		let tick = 0;
		while (findings() === 0 && tick < RESEARCH_TICKS) {
			act(() => {
				vi.advanceTimersByTime(researchDelay(tick));
			});
			tick += 1;
		}
		expect(findings()).toBe(1);
		expect(landed()).toBe(0);
		const feedDone = container.querySelectorAll('.ob-research li[data-state="done"]').length;
		expect(feedDone).toBe(1);
		expect(copies()).toHaveLength(1);
		await finish(copies()[0] as HTMLElement, "ob-finding-travel");
		expect(landed()).toBe(1);
		expect(container.querySelector('[data-landed="true"]')).toHaveAttribute("data-arrived");
	});
});
