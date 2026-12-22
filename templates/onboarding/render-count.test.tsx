// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type * as ReactLibrary from "@tensquads/ui/react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { BUILD_TICKS, buildDelay, RESEARCH_TICKS, researchDelay } from "./build-progress.js";
import { OnboardingDemo } from "./OnboardingDemo.js";
import { PetraBar } from "./PetraBar.js";

const renders = vi.hoisted(() => new Map<number, number>());

vi.mock("@tensquads/ui/react", async (importOriginal) => {
	const library = await importOriginal<typeof ReactLibrary>();
	return {
		...library,
		Squadmate: (props: Parameters<typeof library.Squadmate>[0]) => {
			const size = Number(props.size);
			renders.set(size, (renders.get(size) ?? 0) + 1);
			return <library.Squadmate {...props} />;
		},
	};
});

beforeEach(() => {
	renders.clear();
	vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
	vi.stubGlobal(
		"ResizeObserver",
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	);
	Element.prototype.getAnimations = () => [];
	Element.prototype.scrollIntoView = () => {};
	vi.useFakeTimers();
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

test.each([
	["market", RESEARCH_TICKS, researchDelay],
	["website", BUILD_TICKS, buildDelay],
] as const)("a %s tick does not render the top bar, the Petra bar or the conversation", (stage, ticks, delay) => {
	const petra = vi.spyOn(PetraBar as unknown as { type: typeof PetraBar }, "type");
	const { container } = render(
		<OnboardingDemo initialStage={stage} initialResearchPhase={stage === "market" ? "live" : undefined} />,
	);
	const completed = () =>
		container.querySelectorAll(
			stage === "market"
				? '[data-slot="search-activity-finding"]'
				: '[data-slot="website-build-frame-section"][data-state="done"]',
		).length;
	expect(completed()).toBe(0);
	fireEvent.click(screen.getByRole("button", { name: "Conversation" }));
	const counts = () => [petra.mock.calls.length, renders.get(24) ?? 0, renders.get(30) ?? 0, renders.get(32) ?? 0];
	const before = counts();
	expect(before.every((count) => count > 0)).toBe(true);
	for (let tick = 0; tick < ticks - 1; tick += 1) {
		act(() => {
			vi.advanceTimersByTime(delay(tick));
		});
	}
	expect(completed()).toBeGreaterThan(0);
	expect(counts()).toEqual(before);
});
