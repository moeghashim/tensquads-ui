import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { StageTrack, type StageTrackStage, stageTrackAccessibleName } from "./StageTrack.js";

afterEach(cleanup);

const stagesEn: StageTrackStage[] = [
	{ id: "idea", label: "Idea", owner: "petra" },
	{ id: "market", label: "Market", owner: "machu" },
	{ id: "website", label: "Website", owner: "angkor" },
	{ id: "menu", label: "Menu", owner: "alexandria" },
	{ id: "launch", label: "Launch", owner: "rio" },
];

const stagesAr: StageTrackStage[] = [
	{ id: "idea", label: "الفكرة", owner: "petra" },
	{ id: "market", label: "السوق", owner: "machu" },
	{ id: "website", label: "الموقع", owner: "angkor" },
	{ id: "menu", label: "القائمة", owner: "alexandria" },
	{ id: "launch", label: "الإطلاق", owner: "rio" },
];

describe("StageTrack", () => {
	it("marks stages before active as done, active as current with aria-current='step', and later as upcoming", () => {
		const { rerender } = render(
			<StageTrack
				stages={stagesEn}
				activeStageId="market"
				title="Researching your market"
				ownerTag="Machu · Market researcher"
			/>,
		);

		expect(screen.getByRole("region", { name: "Researching your market" })).toBeTruthy();
		const items = screen.getAllByRole("listitem");
		expect(items).toHaveLength(5);

		expect(items[0]).toHaveAttribute("data-state", "done");
		expect(items[0]).not.toHaveAttribute("aria-current");
		expect(items[0]).toHaveAccessibleName("Idea, done");

		expect(items[1]).toHaveAttribute("data-state", "current");
		expect(items[1]).toHaveAttribute("aria-current", "step");
		expect(items[1]).toHaveAccessibleName("Market, current");

		expect(items[2]).toHaveAttribute("data-state", "upcoming");
		expect(items[2]).not.toHaveAttribute("aria-current");
		expect(items[2]).toHaveAccessibleName("Website, upcoming");

		expect(items[3]).toHaveAttribute("data-state", "upcoming");
		expect(items[4]).toHaveAttribute("data-state", "upcoming");

		rerender(
			<StageTrack stages={stagesEn} activeStageId="menu" title="Interactive menu" ownerTag="Alexandria · Catalog" />,
		);

		const updated = screen.getAllByRole("listitem");
		expect(updated[0]).toHaveAttribute("data-state", "done");
		expect(updated[1]).toHaveAttribute("data-state", "done");
		expect(updated[2]).toHaveAttribute("data-state", "done");
		expect(updated[3]).toHaveAttribute("data-state", "current");
		expect(updated[3]).toHaveAttribute("aria-current", "step");
		expect(updated[4]).toHaveAttribute("data-state", "upcoming");
	});

	it("renders the optional ownerTag inside Badge with tone='info'", () => {
		const { container, rerender } = render(
			<StageTrack
				stages={stagesEn}
				activeStageId="market"
				title="Researching your market"
				ownerTag="Machu · Market researcher"
			/>,
		);

		const badge = container.querySelector('[data-slot="badge"]');
		expect(badge).not.toBeNull();
		expect(badge).toHaveClass("ts-badge--info");
		expect(badge).toHaveTextContent("Machu · Market researcher");

		rerender(<StageTrack stages={stagesEn} activeStageId="market" title="Researching your market" />);
		expect(container.querySelector('[data-slot="badge"]')).toBeNull();
	});

	it("animates only the active stage owner and handles stages without owners", () => {
		const mixed: StageTrackStage[] = [
			{ id: "idea", label: "Idea" },
			{ id: "market", label: "Market", owner: "machu" },
			{ id: "launch", label: "Launch", owner: "rio" },
		];

		const { container } = render(
			<StageTrack stages={mixed} activeStageId="market" title="Researching your market" activeState="planning" />,
		);

		const animated = container.querySelectorAll(".ts-squadmate[data-animated]");
		expect(animated).toHaveLength(1);
		expect(animated[0]).toHaveAttribute("data-state", "planning");

		const firstOwnerSlot = container.querySelectorAll('[data-slot="stage-track-owner"]')[0];
		expect(firstOwnerSlot?.children).toHaveLength(0);
	});

	it("renders gender-neutral Arabic accessible names in RTL", () => {
		const { container } = render(
			<div dir="rtl" lang="ar">
				<StageTrack
					stages={stagesAr}
					activeStageId="market"
					title="دراسة السوق والمنافسين"
					ownerTag="ماتشو · باحث السوق"
					locale="ar"
				/>
			</div>,
		);

		const items = screen.getAllByRole("listitem");
		expect(items[0]).toHaveAccessibleName(stageTrackAccessibleName("الفكرة", "done", "ar"));
		expect(items[0]).toHaveAccessibleName("الفكرة، تم");
		expect(items[1]).toHaveAccessibleName("السوق، حاليًا");
		expect(items[1]).toHaveAttribute("aria-current", "step");
		expect(items[2]).toHaveAccessibleName("الموقع، لاحقًا");

		expect(container.firstElementChild).toHaveAttribute("dir", "rtl");
		expect(container.querySelector("ol.ts-stage-track__list")).not.toBeNull();
	});

	it("replaces motion with fade under prefers-reduced-motion and data-ts-motion-reduced", () => {
		const css = readFileSync(resolve(import.meta.dirname, "../../styles/stage-track.css"), "utf8");
		expect(css).toContain("@media (prefers-reduced-motion: reduce)");
		expect(css).toContain("[data-ts-motion-reduced]");
		expect(css).toContain("ts-motion-fade");

		const { container } = render(
			<div data-ts-motion-reduced="">
				<StageTrack stages={stagesEn} activeStageId="market" title="Researching your market" />
			</div>,
		);

		expect(container.querySelector('[data-slot="stage-track"]')).not.toBeNull();
		expect(screen.getByRole("listitem", { name: "Market, current" })).toHaveAttribute("aria-current", "step");
	});

	it("renders OpenUI English and Arabic fixtures and minimal stages + activeStageId stream", () => {
		const enStream = readFileSync(resolve(import.meta.dirname, "./StageTrack.fixture.en.txt"), "utf8");
		const arStream = readFileSync(resolve(import.meta.dirname, "./StageTrack.fixture.ar.txt"), "utf8");
		const errors: unknown[] = [];

		const { unmount } = render(
			<TensquadsRenderer stream={enStream} locale="en" onError={(err) => errors.push(...err)} />,
		);
		expect(errors).toHaveLength(0);
		expect(screen.getByRole("region", { name: "Researching your market" })).toBeTruthy();
		expect(screen.getByRole("listitem", { name: "Market, current" })).toHaveAttribute("aria-current", "step");
		unmount();

		const { unmount: unmountAr } = render(
			<TensquadsRenderer stream={arStream} locale="ar" onError={(err) => errors.push(...err)} />,
		);
		expect(errors).toHaveLength(0);
		expect(screen.getByRole("region", { name: "دراسة السوق والمنافسين" })).toBeTruthy();
		expect(screen.getByRole("listitem", { name: "السوق، حاليًا" })).toHaveAttribute("aria-current", "step");
		unmountAr();

		const minimalStream =
			'root = StageTrack([{"id": "idea", "label": "Idea"}, {"id": "market", "label": "Market"}], "idea")';
		render(<TensquadsRenderer stream={minimalStream} locale="en" onError={(err) => errors.push(...err)} />);
		expect(errors).toHaveLength(0);
		expect(screen.getByRole("listitem", { name: "Idea, current" })).toHaveAttribute("aria-current", "step");
	});
});
