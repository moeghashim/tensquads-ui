// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type * as ReactLibrary from "@tensquads/ui/react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { BUILD_TICKS, buildDelay, RESEARCH_TICKS, researchDelay } from "./build-progress.js";
import { OnboardingDemo } from "./OnboardingDemo.js";

// The portraits of the parts that stay still: 24 px in the top bar, 30 px on Petra's button in the
// bar, 32 px in the conversation.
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
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

test.each([
	["market", RESEARCH_TICKS, researchDelay],
	["website", BUILD_TICKS, buildDelay],
] as const)("a %s tick does not render the top bar, the Petra bar or the conversation", (stage, ticks, delay) => {
	render(<OnboardingDemo initialStage={stage} initialResearchPhase={stage === "market" ? "live" : undefined} />);
	fireEvent.click(screen.getByRole("button", { name: "Conversation" }));
	const before = [24, 30, 32].map((size) => renders.get(size) ?? 0);
	expect(before.every((count) => count > 0)).toBe(true);
	for (let tick = 0; tick < ticks - 1; tick += 1) {
		act(() => {
			vi.advanceTimersByTime(delay(tick));
		});
	}
	expect([24, 30, 32].map((size) => renders.get(size) ?? 0)).toEqual(before);
});
