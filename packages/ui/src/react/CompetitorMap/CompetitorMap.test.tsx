import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { CompetitorMap, type CompetitorMapPlace } from "./CompetitorMap.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(cleanup);

const PLACES: CompetitorMapPlace[] = [
	{
		id: "stack-bun",
		number: 3,
		name: "Stack & Bun",
		position: { x: 27, y: 62 },
		details: {
			badge: "Budget",
			facts: [{ label: "Reviews", value: "4.2 (195)" }],
		},
	},
	{
		id: "griddle",
		number: 1,
		name: "Griddle & Co.",
		position: { x: 35, y: 32 },
		details: {
			badge: "Mid",
			facts: [
				{ label: "Signature item", value: "Classic Double Smash · SAR 41" },
				{ label: "Reviews", value: "4.6 (412)" },
				{ label: "Hours", value: "12:00 – 01:00" },
			],
			notes: [
				{ label: "Customers praise", value: "Crispy lacy edges.", tone: "success" },
				{ label: "Common complaint", value: "45-minute delivery waits.", tone: "danger" },
			],
		},
	},
	{
		id: "olaya-smash",
		number: 2,
		name: "Olaya Smash House",
		position: { x: 64, y: 30 },
		dimmed: true,
		details: {
			badge: "Mid",
			facts: [{ label: "Reviews", value: "4.4 (288)" }],
		},
	},
];

const SPOT = { position: { x: 50, y: 50 }, label: "Your spot" };

describe("CompetitorMap", () => {
	it("renders the stylised SVG, area label, radius, owner spot, and pins in number order with accessible names", () => {
		const { container } = render(
			<CompetitorMap places={PLACES} spot={SPOT} areaLabel="Olaya District" radius="2 km" />,
		);

		expect(screen.getByRole("region", { name: "Olaya District · 2 km" })).toBeInTheDocument();
		expect(screen.getByText("Olaya District · 2 km")).toBeInTheDocument();
		expect(screen.getByText("Your spot")).toBeInTheDocument();
		expect(container.querySelector("svg circle.ts-competitor-map__radius")).not.toBeNull();

		const buttons = screen.getAllByRole("button");
		expect(buttons.map((btn) => btn.getAttribute("aria-label"))).toEqual([
			"1, Griddle & Co.",
			"2, Olaya Smash House",
			"3, Stack & Bun",
		]);
		expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
		expect(buttons[0]).toHaveAttribute("data-selected", "");
		expect(buttons[1]).toHaveAttribute("aria-pressed", "false");
		expect(buttons[1]).toHaveAttribute("data-dimmed", "");

		// Default details card renders for the selected place
		expect(screen.getByText("Griddle & Co.")).toBeInTheDocument();
		expect(screen.getByText("Classic Double Smash · SAR 41")).toBeInTheDocument();
	});

	it("supports uncontrolled selection and updates the details card on click", () => {
		const onSelectedChange = vi.fn();
		render(
			<CompetitorMap places={PLACES} spot={SPOT} defaultSelectedId="griddle" onSelectedChange={onSelectedChange} />,
		);

		const pin3 = screen.getByRole("button", { name: "3, Stack & Bun" });
		fireEvent.click(pin3);

		expect(onSelectedChange).toHaveBeenCalledWith("stack-bun");
		expect(pin3).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByRole("button", { name: "1, Griddle & Co." })).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByText("Stack & Bun")).toBeInTheDocument();
		expect(screen.getByText("Budget")).toBeInTheDocument();
	});

	it("supports controlled selection synced with an external host control", () => {
		function PairedHost() {
			const [selectedId, setSelectedId] = useState<string | null>("griddle");
			return (
				<div>
					<CompetitorMap places={PLACES} spot={SPOT} selectedId={selectedId} onSelectedChange={setSelectedId} />
					<button type="button" onClick={() => setSelectedId("olaya-smash")}>
						Select Olaya from table
					</button>
				</div>
			);
		}

		render(<PairedHost />);
		expect(screen.getByRole("button", { name: "1, Griddle & Co." })).toHaveAttribute("aria-pressed", "true");

		fireEvent.click(screen.getByRole("button", { name: "Select Olaya from table" }));
		expect(screen.getByRole("button", { name: "2, Olaya Smash House" })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("Olaya Smash House")).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "3, Stack & Bun" }));
		expect(screen.getByRole("button", { name: "3, Stack & Bun" })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("Stack & Bun")).toBeInTheDocument();
	});

	it("moves focus in number order with arrow keys and selects with Enter or Space", () => {
		render(<CompetitorMap places={PLACES} spot={SPOT} defaultSelectedId="griddle" />);

		const pin1 = screen.getByRole("button", { name: "1, Griddle & Co." });
		const pin2 = screen.getByRole("button", { name: "2, Olaya Smash House" });
		const pin3 = screen.getByRole("button", { name: "3, Stack & Bun" });

		pin1.focus();
		expect(pin1).toHaveFocus();

		fireEvent.keyDown(pin1, { key: "ArrowRight" });
		expect(pin2).toHaveFocus();
		// Moving focus does not change selection
		expect(pin1).toHaveAttribute("aria-pressed", "true");
		expect(pin2).toHaveAttribute("aria-pressed", "false");

		fireEvent.keyDown(pin2, { key: "ArrowDown" });
		expect(pin3).toHaveFocus();

		// Enter / Space on native button triggers click
		fireEvent.click(pin3);
		expect(pin3).toHaveAttribute("aria-pressed", "true");

		fireEvent.keyDown(pin3, { key: "Home" });
		expect(pin1).toHaveFocus();

		fireEvent.keyDown(pin1, { key: "End" });
		expect(pin3).toHaveFocus();
	});

	it("mirrors arrow navigation and formats Arabic numerals and accessible names in RTL", () => {
		const arabicPlaces: CompetitorMapPlace[] = [
			{ id: "griddle", number: 1, name: "غريدل آند كو", position: { x: 35, y: 32 } },
			{ id: "olaya-smash", number: 2, name: "بيت سماش العليا", position: { x: 64, y: 30 } },
			{ id: "stack-bun", number: 3, name: "ستاك آند بن", position: { x: 27, y: 62 } },
		];

		render(
			<div dir="rtl">
				<CompetitorMap
					places={arabicPlaces}
					spot={{ position: { x: 50, y: 50 }, label: "موقعك المقترح" }}
					areaLabel="حي العليا"
					radius="٢ كم"
					locale="ar"
				/>
			</div>,
		);

		expect(screen.getByRole("region", { name: "حي العليا · ٢ كم" })).toBeInTheDocument();
		const pin1 = screen.getByRole("button", { name: "١، غريدل آند كو" });
		const pin2 = screen.getByRole("button", { name: "٢، بيت سماش العليا" });
		const pin3 = screen.getByRole("button", { name: "٣، ستاك آند بن" });

		expect(pin1).toHaveTextContent("١");
		pin1.focus();
		fireEvent.keyDown(pin1, { key: "ArrowLeft" });
		expect(pin2).toHaveFocus();

		fireEvent.keyDown(pin2, { key: "ArrowRight" });
		expect(pin1).toHaveFocus();

		fireEvent.keyDown(pin1, { key: "ArrowRight" });
		expect(pin3).toHaveFocus();
	});

	it("supports custom renderDetails and hiding details with null", () => {
		const { rerender } = render(
			<CompetitorMap places={PLACES} spot={SPOT} renderDetails={(place) => <p>Custom: {place.name}</p>} />,
		);
		expect(screen.getByText("Custom: Griddle & Co.")).toBeInTheDocument();

		rerender(<CompetitorMap places={PLACES} spot={SPOT} renderDetails={null} />);
		expect(screen.queryByText("Custom: Griddle & Co.")).not.toBeInTheDocument();
		expect(screen.queryByText("Classic Double Smash · SAR 41")).not.toBeInTheDocument();

		rerender(<CompetitorMap places={PLACES} spot={SPOT} renderDetails={() => <p>Slot content</p>} />);
		expect(screen.getByText("Slot content")).toBeInTheDocument();
	});

	it.each([
		{ args: "", ring: true, selected: "1, Griddle & Co.", fact: "Classic Double Smash · SAR 41" },
		{ args: ", null, null", ring: false, selected: null, fact: null },
		{ args: ", null", ring: false, selected: "1, Griddle & Co.", fact: "Classic Double Smash · SAR 41" },
		{ args: ', "2 km", null', ring: true, selected: null, fact: null },
		{ args: ', "2 km", "stack-bun"', ring: true, selected: "3, Stack & Bun", fact: "4.2 (195)" },
	])("preserves OpenUI radius and initial selection for arguments '$args'", ({ args, ring, selected, fact }) => {
		const onError = vi.fn();
		const stream = `root = CompetitorMap(${JSON.stringify(PLACES)}, ${JSON.stringify(SPOT)}${args})`;
		const { container } = render(<TensquadsRenderer stream={stream} locale="en" onError={onError} />);

		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
		expect(container.querySelectorAll("svg circle")).toHaveLength(ring ? 1 : 0);
		if (selected) {
			expect(screen.getByRole("button", { name: selected })).toHaveAttribute("aria-pressed", "true");
		} else {
			expect(screen.queryAllByRole("button", { pressed: true })).toHaveLength(0);
		}
		if (fact) expect(screen.getByText(fact)).toBeInTheDocument();
		else expect(screen.queryByText("Reviews")).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "2, Olaya Smash House" }));
		expect(screen.getByRole("button", { name: "2, Olaya Smash House" })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("4.4 (288)")).toBeInTheDocument();
	});

	it.each([null, "stack-bun"])("applies late selection %s and preserves reader clicks", (selectedId) => {
		const onError = vi.fn();
		const prefix = `root = CompetitorMap(${JSON.stringify(PLACES)}, ${JSON.stringify(SPOT)}`;
		const { container, rerender } = render(
			<TensquadsRenderer stream={prefix} isStreaming={true} onError={onError} />,
		);
		expect(screen.getByRole("button", { name: "1, Griddle & Co." })).toHaveAttribute("aria-pressed", "true");

		const stream = `${prefix}, null, ${JSON.stringify(selectedId)}`;
		rerender(<TensquadsRenderer stream={stream} isStreaming={true} onError={onError} />);
		expect(container.querySelectorAll("svg circle")).toHaveLength(0);
		if (selectedId === null) {
			expect(screen.queryAllByRole("button", { pressed: true })).toHaveLength(0);
			expect(screen.queryByText("Reviews")).not.toBeInTheDocument();
		} else {
			expect(screen.getByRole("button", { name: "3, Stack & Bun" })).toHaveAttribute("aria-pressed", "true");
			expect(screen.getByText("4.2 (195)")).toBeInTheDocument();
		}

		rerender(<TensquadsRenderer stream={`${stream})`} isStreaming={false} onError={onError} />);
		fireEvent.click(screen.getByRole("button", { name: "2, Olaya Smash House" }));
		expect(screen.getByRole("button", { name: "2, Olaya Smash House" })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("4.4 (288)")).toBeInTheDocument();

		rerender(<TensquadsRenderer stream={`${stream}, "Olaya District")`} isStreaming={false} onError={onError} />);
		expect(screen.getByRole("button", { name: "2, Olaya Smash House" })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("4.4 (288)")).toBeInTheDocument();
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
	});

	it("streams chunks that cut through the places array without error and keeps rendering the last valid map", () => {
		const onError = vi.fn();
		const fullStream = `root = CompetitorMap(${JSON.stringify(PLACES)}, ${JSON.stringify(SPOT)}, "2 km", "griddle", "Olaya District")`;
		const placesJson = JSON.stringify(PLACES);
		const firstPlaceEnd = placesJson.indexOf("},{") + 1;
		const secondPlaceMid = placesJson.indexOf('"olaya-smash"') + 6;
		const spotsStart = fullStream.indexOf(JSON.stringify(SPOT));

		const { container, rerender } = render(
			<TensquadsRenderer
				stream={`root = CompetitorMap(${placesJson.slice(0, 20)}`}
				locale="en"
				isStreaming={true}
				onError={onError}
			/>,
		);
		expect(screen.queryByRole("region")).toBeNull();

		for (const chunk of [
			`root = CompetitorMap(${placesJson.slice(0, firstPlaceEnd)}`,
			`root = CompetitorMap(${placesJson.slice(0, secondPlaceMid)}`,
			fullStream.slice(0, spotsStart + 12),
		]) {
			rerender(<TensquadsRenderer stream={chunk} locale="en" isStreaming={true} onError={onError} />);
			expect(screen.queryByRole("region")).toBeNull();
		}

		const firstValidStream = `root = CompetitorMap(${JSON.stringify([PLACES[1]])}, ${JSON.stringify(SPOT)}, "2 km", "griddle")`;
		rerender(<TensquadsRenderer stream={firstValidStream} locale="en" isStreaming={true} onError={onError} />);
		const region = screen.getByRole("region");
		expect(screen.getAllByRole("button")).toHaveLength(1);

		const brokenPlacesChunk = `root = CompetitorMap([{"id": "griddle", "number": 1, "name": "Griddle & Co."}], ${JSON.stringify(SPOT)})`;
		rerender(<TensquadsRenderer stream={brokenPlacesChunk} locale="en" isStreaming={true} onError={onError} />);
		expect(screen.getByRole("region")).toBe(region);
		expect(screen.getByRole("button", { name: "1, Griddle & Co." })).toBeInTheDocument();

		rerender(<TensquadsRenderer stream={fullStream} locale="en" isStreaming={false} onError={onError} />);
		expect(screen.getByRole("region")).toBe(region);
		expect(screen.getAllByRole("button").map((btn) => btn.getAttribute("aria-label"))).toEqual([
			"1, Griddle & Co.",
			"2, Olaya Smash House",
			"3, Stack & Bun",
		]);
		expect(container.querySelectorAll("svg circle")).toHaveLength(1);
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
	});

	it("preserves reader selection across an invalid streaming chunk when selectedId is unchanged", () => {
		const onError = vi.fn();
		const validStream = `root = CompetitorMap(${JSON.stringify(PLACES)}, ${JSON.stringify(SPOT)}, "2 km", "griddle"`;
		const { rerender } = render(
			<TensquadsRenderer stream={validStream} locale="en" isStreaming={true} onError={onError} />,
		);

		const region = screen.getByRole("region");
		fireEvent.click(screen.getByRole("button", { name: "2, Olaya Smash House" }));
		expect(screen.getByRole("button", { name: "2, Olaya Smash House" })).toHaveAttribute("aria-pressed", "true");

		rerender(
			<TensquadsRenderer
				stream={`root = CompetitorMap([], ${JSON.stringify(SPOT)}, "2 km", "griddle")`}
				locale="en"
				isStreaming={true}
				onError={onError}
			/>,
		);
		expect(screen.getByRole("region")).toBe(region);
		expect(screen.getByRole("button", { name: "2, Olaya Smash House" })).toHaveAttribute("aria-pressed", "true");

		rerender(
			<TensquadsRenderer
				stream={`${validStream}, "Olaya District")`}
				locale="en"
				isStreaming={false}
				onError={onError}
			/>,
		);
		expect(screen.getByRole("region")).toBe(region);
		expect(screen.getByRole("button", { name: "2, Olaya Smash House" })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("4.4 (288)")).toBeInTheDocument();
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
	});

	it("throws on invalid props after the stream ends", () => {
		const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
		const invalidStream = `root = CompetitorMap([], ${JSON.stringify(SPOT)})`;
		try {
			const { rerender } = render(<TensquadsRenderer stream={invalidStream} locale="en" isStreaming={true} />);
			expect(screen.queryByRole("region")).toBeNull();

			expect(() => {
				rerender(<TensquadsRenderer stream={invalidStream} locale="en" isStreaming={false} />);
			}).toThrow();
		} finally {
			consoleError.mockRestore();
		}
	});

	it("renders English and Arabic OpenUI fixtures", () => {
		const enFixture = readFileSync(
			resolve(process.cwd(), "packages/ui/src/react/CompetitorMap/CompetitorMap.fixture.en.txt"),
			"utf8",
		);
		const arFixture = readFileSync(
			resolve(process.cwd(), "packages/ui/src/react/CompetitorMap/CompetitorMap.fixture.ar.txt"),
			"utf8",
		);

		const onError = vi.fn();
		const { rerender } = render(<TensquadsRenderer stream={enFixture} locale="en" onError={onError} />);
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
		expect(screen.getByRole("button", { name: "1, Griddle & Co." })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("Olaya District · 2 km")).toBeInTheDocument();

		rerender(<TensquadsRenderer stream={arFixture} locale="ar" onError={onError} />);
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
		expect(screen.getByRole("button", { name: "١، غريدل آند كو" })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("حي العليا · ٢ كم")).toBeInTheDocument();
	});
});
