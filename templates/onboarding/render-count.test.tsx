// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render } from "@testing-library/react";
import { createElement, memo } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { researchDelay } from "./build-progress.js";
import { OnboardingDemo } from "./OnboardingDemo.js";

// The counters wrap each part in `memo`, as the part itself is: a new prop from the parent counts.
const renders = vi.hoisted(() => ({ topBar: 0, petraBar: 0 }));

vi.mock("./TopBar", async (importOriginal) => {
	const actual = await importOriginal<typeof import("./TopBar.js")>();
	return {
		TopBar: memo((props: Parameters<typeof actual.TopBar>[0]) => {
			renders.topBar += 1;
			return createElement(actual.TopBar, props);
		}),
	};
});

vi.mock("./PetraBar", async (importOriginal) => {
	const actual = await importOriginal<typeof import("./PetraBar.js")>();
	return {
		PetraBar: memo((props: Parameters<typeof actual.PetraBar>[0]) => {
			renders.petraBar += 1;
			return createElement(actual.PetraBar, props);
		}),
	};
});

beforeEach(() => {
	vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
	Element.prototype.getAnimations = () => [];
	Element.prototype.scrollIntoView = () => {};
	Element.prototype.checkVisibility = () => true;
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

test("a research tick renders neither the top bar nor the Petra bar, with its conversation and squad", () => {
	vi.useFakeTimers();
	const { container } = render(
		<OnboardingDemo initialStage="market" initialPath="burgers" initialResearchPhase="live" />,
	);
	const state = () => container.querySelector('[data-slot="search-activity"]')?.textContent;
	const first = state();
	const before = { ...renders };
	// The first ticks only move the research: no new line from Petra yet.
	for (let tick = 0; tick < 3; tick += 1) {
		act(() => {
			vi.advanceTimersByTime(researchDelay(tick));
		});
	}
	expect(state()).not.toBe(first);
	expect(renders).toEqual(before);
});
