import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { AreaMap } from "./AreaMap.js";
import { AreaMapDataProvider, AreaMapSourceProvider } from "./context.js";
import { findAreaGap } from "./gap.js";
import { destination } from "./geo.js";
import * as maplibre from "./maplibre.js";
import { carryView, type Framing, fitPoints, fitWidth, place, type View } from "./project.js";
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
const delay = (name: string) => pin(name).style.getPropertyValue("--ts-map-delay");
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

	it.each([0, 90, 180, 270])("fits the entire gap opposite a place at %i degrees without a ring", (bearing) => {
		const places = [{ ...PLACES[0]!, ...at(bearing, 2) }];
		const gap = findAreaGap({ spot: SPOT, places });
		const { container } = render(<AreaMap spot={SPOT} places={places} gap={gap} />);
		const shape = container.querySelector(".ts-area-map__gap")!;
		const [left, top, width, height] = shape.closest("svg")!.getAttribute("viewBox")!.split(" ").map(Number);
		const vertices = shape.getAttribute("d")!.slice(1, -1).split("L");
		expect(vertices.length).toBeGreaterThan(2);
		for (const vertex of vertices) {
			const [x, y] = vertex.split(" ").map(Number);
			expect(x).toBeGreaterThanOrEqual(left! - 0.000001);
			expect(x).toBeLessThanOrEqual(left! + width! + 0.000001);
			expect(y).toBeGreaterThanOrEqual(top! - 0.000001);
			expect(y).toBeLessThanOrEqual(top! + height! + 0.000001);
		}
	});

	it("skips WebGL on empty maps and resumes when valid places return", () => {
		vi.stubGlobal("WebGL2RenderingContext", class {});
		const probe = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
		try {
			const map = (places: AreaMapPlace[]) => <AreaMap spot={{ ...SPOT, lat: Number.NaN }} places={places} />;
			const { rerender } = render(map([]));
			expect(screen.getByRole("region")).toHaveAttribute("data-streets", "plain");
			expect(probe).not.toHaveBeenCalled();
			rerender(map(PLACES));
			expect(probe).toHaveBeenCalledWith("webgl2");
			probe.mockClear();
			rerender(map([]));
			expect(probe).not.toHaveBeenCalled();
			rerender(map(PLACES));
			expect(probe).toHaveBeenCalledWith("webgl2");
		} finally {
			probe.mockRestore();
			vi.unstubAllGlobals();
		}
	});

	it("separates pins 11 m apart inside a 40 m search ring", () => {
		const places = [
			{ ...PLACES[1]!, ...at(90, 0.011) },
			{ ...PLACES[2]!, ...at(90, 0.022) },
		];
		render(<AreaMap spot={SPOT} places={places} radiusKm={0.04} />);
		const x = (name: string) => Number(pin(name).style.getPropertyValue("--ts-map-fx"));
		// On a 280 px map span the two 28 px pins must not overlap.
		expect(x("2, Olaya Smash House, dimmed") - x("1, Griddle & Co.")).toBeGreaterThanOrEqual(28 / 280);
	});

	// Math differs in the last digits between a server and a browser. Long decimals would not hydrate.
	it("draws the ring with rounded positions", () => {
		render(<AreaMap spot={SPOT} places={PLACES} radiusKm={2} />);
		const path = document.querySelector(".ts-area-map__ring")?.getAttribute("d");
		expect(path).toMatch(/^M/);
		expect(path).not.toMatch(/\.\d{8,}/);
	});

	it("lands the first places one after the other and a later place at once", () => {
		const { rerender } = render(<AreaMap spot={SPOT} places={PLACES.slice(0, 2)} radiusKm={2} />);
		expect(screen.getByRole("region")).toHaveAttribute("data-motion", "play");
		expect([delay("1, Griddle & Co."), delay("3, Stack & Bun")]).toEqual(["900ms", "1120ms"]);
		rerender(<AreaMap spot={SPOT} places={PLACES} radiusKm={2} />);
		expect(delay("2, Olaya Smash House, dimmed")).toBe("0ms");
		expect(delay("3, Stack & Bun")).toBe("1120ms");
	});

	it("lands a returning pin immediately without changing the other pins' delays", () => {
		const { rerender } = render(<AreaMap spot={SPOT} places={PLACES} />);
		const last = delay("3, Stack & Bun");
		expect(delay("1, Griddle & Co.")).toBe("900ms");
		rerender(<AreaMap spot={SPOT} places={PLACES.filter((place) => place.id !== "griddle")} />);
		expect(delay("3, Stack & Bun")).toBe(last);
		rerender(<AreaMap spot={SPOT} places={PLACES} />);
		expect(delay("1, Griddle & Co.")).toBe("0ms");
		expect(delay("3, Stack & Bun")).toBe(last);
	});

	it("asks no service with a null source, from the prop or the provider", () => {
		for (const map of [
			<AreaMap key="prop" spot={SPOT} places={PLACES} source={null} />,
			<AreaMapSourceProvider key="provider" source={null}>
				<AreaMap spot={SPOT} places={PLACES} />
			</AreaMapSourceProvider>,
		]) {
			render(map);
			expect(screen.getByRole("region")).toHaveAttribute("data-streets", "plain");
			expect(credit()).toBeNull();
			expect(screen.queryByRole("button", { name: "Zoom in" })).toBeNull();
			cleanup();
		}
	});

	it("removes the old map before it can request the new spot when source becomes null", async () => {
		const jumpTo = vi.fn();
		const remove = vi.fn();
		class StreetMap {
			jumpTo = jumpTo;
			remove = remove;
			redraw = vi.fn();
			setMissingStyleImageResolver = vi.fn();
			on(event: string, listener: (data: unknown) => void) {
				if (event === "sourcedata") listener({ sourceId: "streets", tile: { latestRawTileData: true } });
				return { unsubscribe: vi.fn() };
			}
			once(event: string, listener: () => void) {
				if (event === "load") listener();
			}
		}

		vi.stubGlobal("WebGL2RenderingContext", class {});
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
			getExtension: () => null,
		} as unknown as WebGL2RenderingContext);
		vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(700);
		vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(440);
		vi.spyOn(maplibre, "loadMapLibre").mockResolvedValue({
			Map: StreetMap,
		} as unknown as Awaited<ReturnType<typeof maplibre.loadMapLibre>>);
		try {
			const { rerender } = render(<AreaMap spot={SPOT} places={[]} radiusKm={2} />);
			const map = screen.getByRole("region");
			await waitFor(() => expect(map).toHaveAttribute("data-streets", "ready"));
			fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
			await waitFor(() => expect(jumpTo).toHaveBeenCalled());
			jumpTo.mockClear();

			const london = { lat: 51.5, lng: -0.12, label: "London" };
			rerender(<AreaMap spot={london} places={[]} radiusKm={2} source={null} />);
			expect(map).toHaveAttribute("data-streets", "plain");
			expect(screen.getByText("London")).toBeVisible();
			expect(remove).toHaveBeenCalledOnce();
			expect(jumpTo).not.toHaveBeenCalled();
		} finally {
			vi.restoreAllMocks();
			vi.unstubAllGlobals();
		}
	});

	it.each([
		["", "", "", ""],
		["600px", "", "", ""],
		["", "3", "", ""],
		["600px", "3", "600px", "200px"],
	])("redraws for print with width '%s' and aspect '%s'", async (width, aspect, expectedWidth, expectedHeight) => {
		const redraw = vi.fn();
		const setStyle = vi.fn();
		const resize = vi.fn();
		const options: Record<string, unknown>[] = [];
		class StreetMap {
			constructor(given: Record<string, unknown>) {
				options.push(given);
			}
			jumpTo = vi.fn();
			remove = vi.fn();
			redraw = redraw;
			resize = resize;
			setStyle = setStyle;
			setMissingStyleImageResolver = vi.fn();
			on(event: string, listener: (data: unknown) => void) {
				if (event === "sourcedata") listener({ sourceId: "streets", tile: { latestRawTileData: true } });
				return { unsubscribe: vi.fn() };
			}
			once(event: string, listener: () => void) {
				if (event === "load" || event === "style.load") listener();
			}
		}
		vi.stubGlobal("WebGL2RenderingContext", class {});
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
			getExtension: () => null,
		} as unknown as WebGL2RenderingContext);
		vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
			return Number.parseFloat(this.style.inlineSize) || 700;
		});
		vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(440);
		vi.spyOn(maplibre, "loadMapLibre").mockResolvedValue({
			Map: StreetMap,
		} as unknown as Awaited<ReturnType<typeof maplibre.loadMapLibre>>);
		// The browser can print as soon as the page says "ready". An observer runs right after that change of the DOM,
		// before React runs passive effects, so the listener must be there already.
		let printed = false;
		const readiness = new MutationObserver(() => {
			if (!document.querySelector('[data-streets="ready"]')) return;
			readiness.disconnect();
			setStyle.mockClear();
			redraw.mockClear();
			window.dispatchEvent(new Event("beforeprint"));
			printed = true;
		});
		try {
			readiness.observe(document.body, { subtree: true, attributeFilter: ["data-streets"] });
			render(<AreaMap spot={SPOT} places={PLACES} radiusKm={2} />);
			const stage = document.querySelector<HTMLElement>(".ts-area-map__stage")!;
			stage.style.setProperty("--ts-map-print-width", width);
			stage.style.setProperty("--ts-map-print-aspect", aspect);
			await waitFor(() => expect(printed).toBe(true));
			// Without the kept drawing buffer a printed canvas is blank.
			expect(options[0]?.canvasContextAttributes).toEqual({ preserveDrawingBuffer: true });
			expect(stage.style.inlineSize).toBe(expectedWidth);
			expect(stage.style.blockSize).toBe(expectedHeight);
			expect(setStyle).toHaveBeenCalledOnce();
			expect(redraw).toHaveBeenCalled();
			window.dispatchEvent(new Event("afterprint"));
			expect(stage.style.inlineSize).toBe("");
			expect(stage.style.blockSize).toBe("");
		} finally {
			readiness.disconnect();
			vi.restoreAllMocks();
			vi.unstubAllGlobals();
		}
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

	it("waits for the first complete place id before showing the map", () => {
		const { container, rerender } = render(data("root = AreaMap(", true));
		expect(screen.queryByRole("region")).toBeNull();
		for (const prefix of ["placeI", '["gri']) {
			rerender(data("root = AreaMap(" + prefix, true));
			expect(container.textContent).toBe("");
			expect(screen.queryByRole("region")).toBeNull();
		}
		rerender(data('root = AreaMap(["griddle"])', true));
		expect(pins()).toEqual(["1, Griddle & Co."]);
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

	it("keeps the reader's selection until a shown id or a completed null arrives", () => {
		const { rerender } = render(data("root = AreaMap()", true));
		fireEvent.click(pin("3, Stack & Bun"));
		rerender(data('root = AreaMap(null, 2, null, false, "gri', true));
		expect(pin("3, Stack & Bun")).toHaveAttribute("aria-pressed", "true");
		rerender(data('root = AreaMap(["stack"], 2, null, false, "griddle")', true));
		expect(pin("3, Stack & Bun")).toHaveAttribute("aria-pressed", "true");
		rerender(data('root = AreaMap(null, 2, null, false, "griddle")', true));
		expect(pin("1, Griddle & Co.")).toHaveAttribute("aria-pressed", "true");
		fireEvent.click(pin("3, Stack & Bun"));
		rerender(data('root = AreaMap(null, 2, ["stack"])'));
		expect(pin("3, Stack & Bun")).toHaveAttribute("aria-pressed", "true");
		rerender(data("root = AreaMap(null, 2, null, false, null)"));
		expect(pin("3, Stack & Bun")).toHaveAttribute("aria-pressed", "false");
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

describe("a new fit", () => {
	const size = { width: 700, height: 440 };
	const around: Framing = { fit: fitPoints([SPOT, at(300, 0.4)]), padding: { x: 32, top: 56, bottom: 56 } };
	const wider: Framing = { fit: fitPoints([SPOT, at(300, 0.4), at(120, 3)]), padding: { x: 16, top: 40, bottom: 20 } };
	const pixel = ({ fit, padding }: Framing, view: View, point: { lat: number; lng: number }) => {
		const unit = fitWidth({ fit, padding }, size) * view.k;
		const [x, y] = place(fit, point);
		return [
			size.width / 2 + view.x + unit * x,
			size.height / 2 + (padding.top - padding.bottom) / 2 + view.y + unit * y,
		];
	};

	it("shows each ground point at the same pixel in the first frame", () => {
		for (const view of [
			{ k: 1, x: 0, y: 0 },
			{ k: 2.5, x: 90, y: -40 },
		]) {
			const carried = carryView(view, around, wider, size);
			for (const point of [SPOT, at(45, 0.8), at(200, 2)]) {
				const [x, y] = pixel(around, view, point);
				const [nextX, nextY] = pixel(wider, carried, point);
				expect(nextX).toBeCloseTo(x!, 1);
				expect(nextY).toBeCloseTo(y!, 1);
			}
		}
	});

	it("goes the short way across the 180 degree line", () => {
		const west: Framing = { ...around, fit: fitPoints([{ lat: 0, lng: 179.99 }]) };
		const east: Framing = { ...around, fit: fitPoints([{ lat: 0, lng: -179.99 }]) };
		expect(Math.abs(carryView({ k: 1, x: 0, y: 0 }, west, east, size).x)).toBeLessThan(size.width * 10);
	});
});
