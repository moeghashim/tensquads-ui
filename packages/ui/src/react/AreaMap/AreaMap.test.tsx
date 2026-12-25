import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { AreaMap } from "./AreaMap.js";
import { AreaMapDataProvider, AreaMapSourceProvider } from "./context.js";
import { findAreaGap } from "./gap.js";
import { destination } from "./geo.js";
import type { AreaMapPlace } from "./types.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(cleanup);

const SPOT = { lat: 24.6935, lng: 46.685, label: "Your spot" };
const at = (bearing: number, km: number) => destination(SPOT, bearing, km);
const PLACES: AreaMapPlace[] = [
	{ id: "stack", number: 3, name: "Stack & Bun", ...at(238, 1.1) },
	{
		id: "griddle",
		number: 1,
		name: "Griddle & Co.",
		...at(300, 0.4),
		details: { badge: "Mid", facts: [{ label: "Reviews", value: "4.6 (412)" }] },
	},
	{ id: "olaya", number: 2, name: "Olaya Smash House", ...at(12, 0.7), dimmed: true },
];
const pins = () => screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"));
const pin = (name: string) => screen.getByRole("button", { name });
const credit = () => document.querySelector(".ts-area-map__credit");

describe("AreaMap", () => {
	it("lists the pins in number order in one tab stop, with nothing selected", () => {
		render(<AreaMap spot={SPOT} places={PLACES} radiusKm={2} />);
		expect(screen.getByRole("region", { name: "Map of places near your spot" })).toBeInTheDocument();
		expect(pins()).toEqual(["1, Griddle & Co.", "2, Olaya Smash House, dimmed", "3, Stack & Bun"]);
		expect(screen.getAllByRole("button").map((button) => button.tabIndex)).toEqual([0, -1, -1]);
		for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("aria-pressed", "false");
		expect(screen.queryByText("4.6 (412)")).toBeNull();
		expect(screen.getByText("Your spot")).toBeInTheDocument();
		expect(document.querySelector(".ts-area-map__ring")).not.toBeNull();
	});

	it("moves with the arrow keys and selects a pin", () => {
		const changed = vi.fn();
		render(<AreaMap spot={SPOT} places={PLACES} onSelectedChange={changed} />);
		pin("1, Griddle & Co.").focus();
		fireEvent.keyDown(pin("1, Griddle & Co."), { key: "ArrowRight" });
		expect(pin("2, Olaya Smash House, dimmed")).toHaveFocus();
		fireEvent.keyDown(pin("2, Olaya Smash House, dimmed"), { key: "End" });
		expect(pin("3, Stack & Bun")).toHaveFocus();
		expect(changed).not.toHaveBeenCalled();
		fireEvent.click(pin("1, Griddle & Co."));
		expect(changed).toHaveBeenCalledWith("griddle");
		expect(pin("1, Griddle & Co.")).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("4.6 (412)")).toBeInTheDocument();
	});

	it("dims the pins that are not highlighted", () => {
		const { rerender } = render(<AreaMap spot={SPOT} places={PLACES} highlightIds={["stack"]} />);
		expect(pins()).toEqual(["1, Griddle & Co., dimmed", "2, Olaya Smash House, dimmed", "3, Stack & Bun"]);
		rerender(<AreaMap spot={SPOT} places={PLACES} highlightIds={[]} />);
		expect(pins().every((name) => name?.endsWith("dimmed"))).toBe(true);
		rerender(<AreaMap spot={SPOT} places={PLACES} highlightIds={null} />);
		expect(pins().filter((name) => name?.endsWith("dimmed"))).toHaveLength(1);
	});

	it("writes Arabic numerals, names and status", () => {
		const gap = findAreaGap({ spot: SPOT, places: PLACES });
		render(<AreaMap spot={SPOT} places={PLACES} gap={gap} locale="ar" status="الفجوة" />);
		expect(pins()).toContain("٢، Olaya Smash House، باهت");
		expect(screen.getByText("فجوة")).toBeInTheDocument();
		expect(screen.getByRole("status")).toHaveTextContent("الفجوة");
		expect(screen.getByRole("region", { name: "خريطة الأماكن القريبة من موقعك" })).toBeInTheDocument();
	});

	it("shows the plain ground without WebGL, with no zoom buttons and with the credit", () => {
		render(<AreaMap spot={SPOT} places={PLACES} radiusKm={2} />);
		expect(screen.getByRole("region")).toHaveAttribute("data-streets", "plain");
		expect(screen.queryByRole("button", { name: "Zoom in" })).toBeNull();
		expect(credit()).toHaveTextContent("OpenFreeMap © OpenMapTiles Data from OpenStreetMap");
		expect(screen.getByRole("link", { name: "OpenStreetMap" })).toBeInTheDocument();
	});

	// Math differs in the last digits between a server and a browser. Long decimals would not hydrate.
	it("draws the ring with rounded positions", () => {
		render(<AreaMap spot={SPOT} places={PLACES} radiusKm={2} />);
		const path = document.querySelector(".ts-area-map__ring")?.getAttribute("d");
		expect(path).toMatch(/^M/);
		expect(path).not.toMatch(/\.\d{8,}/);
	});

	it("takes the source from the provider, and the prop wins", () => {
		const own = { tiles: "/tiles.json", glyphs: "/{fontstack}/{range}.pbf", attribution: "Own streets" };
		const { rerender } = render(
			<AreaMapSourceProvider source={own}>
				<AreaMap spot={SPOT} places={PLACES} />
			</AreaMapSourceProvider>,
		);
		expect(credit()).toHaveTextContent("Own streets");
		rerender(
			<AreaMapSourceProvider source={own}>
				<AreaMap spot={SPOT} places={PLACES} source={{ ...own, attribution: "Prop streets" }} />
			</AreaMapSourceProvider>,
		);
		expect(credit()).toHaveTextContent("Prop streets");
	});

	it("leaves out places with impossible coordinates and does not break", () => {
		const broken = [
			{ id: "nan", number: 4, name: "Nowhere", lat: Number.NaN, lng: 46 },
			{ id: "far", number: 5, name: "Far", lat: 99, lng: 200 },
		];
		const { rerender } = render(<AreaMap spot={SPOT} places={[...PLACES, ...broken]} radiusKm={Number.NaN} />);
		expect(pins()).toHaveLength(3);
		expect(document.querySelector(".ts-area-map__ring")).toBeNull();
		rerender(<AreaMap spot={{ ...SPOT, lat: Number.NaN }} places={broken} radiusKm={2} />);
		expect(screen.queryByRole("button")).toBeNull();
		expect(screen.queryByText("Your spot")).toBeNull();
		expect(document.body.innerHTML).not.toContain("NaN");
	});

	it("hides the details when renderDetails is null and takes custom details", () => {
		const { rerender } = render(
			<AreaMap spot={SPOT} places={PLACES} defaultSelectedId="griddle" renderDetails={null} />,
		);
		expect(screen.queryByText("4.6 (412)")).toBeNull();
		rerender(<AreaMap spot={SPOT} places={PLACES} selectedId="stack" renderDetails={(item) => <p>{item.name}</p>} />);
		expect(screen.getByText("Stack & Bun")).toBeInTheDocument();
	});
});

describe("AreaMap in OpenUI", () => {
	const data = (stream: string, streaming = false, locale: "en" | "ar" = "en") => (
		<AreaMapDataProvider spot={SPOT} places={PLACES}>
			<TensquadsRenderer stream={stream} locale={locale} isStreaming={streaming} />
		</AreaMapDataProvider>
	);

	it("shows every place without ids, and only known places with ids", () => {
		const { rerender } = render(data("root = AreaMap()"));
		expect(pins()).toHaveLength(3);
		rerender(data('root = AreaMap(["stack", "unknown"], 2)'));
		expect(pins()).toEqual(["3, Stack & Bun"]);
	});

	it("computes the gap from a flag", () => {
		render(data("root = AreaMap(null, 2, null, true)"));
		expect(screen.getByText("Gap")).toBeInTheDocument();
	});

	it("shows a message with no known id or no provider", () => {
		const { rerender } = render(data('root = AreaMap(["unknown"])'));
		expect(screen.getByText("This map has no places to show.")).toBeInTheDocument();
		expect(screen.queryByRole("button")).toBeNull();
		rerender(<TensquadsRenderer stream="root = AreaMap()" locale="ar" />);
		expect(screen.getByText("لا توجد أماكن لعرضها على هذه الخريطة.")).toBeInTheDocument();
	});

	it("keeps the last valid map and the reader's selection while streaming", () => {
		const { rerender } = render(data('root = AreaMap(["griddle", "stack"], 2', true));
		const region = screen.getByRole("region");
		fireEvent.click(pin("3, Stack & Bun"));
		rerender(data('root = AreaMap(["gri', true));
		expect(screen.getByRole("region")).toBe(region);
		expect(pins()).toHaveLength(2);
		rerender(data('root = AreaMap(["griddle", "stack"], 2, ["stack"], false)'));
		expect(screen.getByRole("region")).toBe(region);
		expect(pin("3, Stack & Bun")).toHaveAttribute("aria-pressed", "true");
		rerender(data('root = AreaMap(["griddle", "stack"], 2, ["stack"], false, "griddle")'));
		expect(pin("1, Griddle & Co., dimmed")).toHaveAttribute("aria-pressed", "true");
	});

	it("renders the English and Arabic fixtures", () => {
		const fixture = (locale: string) =>
			readFileSync(resolve(import.meta.dirname, `AreaMap.fixture.${locale}.txt`), "utf8");
		const onError = vi.fn();
		const view = (locale: "en" | "ar") => (
			<AreaMapDataProvider spot={SPOT} places={PLACES}>
				<TensquadsRenderer stream={fixture(locale)} locale={locale} onError={onError} />
			</AreaMapDataProvider>
		);
		const { rerender } = render(view("en"));
		expect(screen.getByRole("region", { name: "Burger places near your spot" })).toBeInTheDocument();
		expect(pin("1, Griddle & Co.")).toHaveAttribute("aria-pressed", "true");
		rerender(view("ar"));
		expect(screen.getByRole("region", { name: "مطاعم البرجر قرب موقعك" })).toBeInTheDocument();
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
	});
});
