import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { SiteBuildMap, type SiteBuildMapSection } from "./SiteBuildMap.js";
import { siteBuildMapPropsSchema } from "./SiteBuildMap.openui.schema.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const SECTIONS: readonly SiteBuildMapSection[] = [
	{ id: "hero", label: "Hero", state: "done" },
	{ id: "menu", label: "Menu", state: "building", kind: "grid" },
	{ id: "orders", label: "Order & checkout", shortLabel: "Order", state: "queued" },
	{ id: "hours", label: "Hours & location", shortLabel: "Hours", state: "queued", kind: "map" },
];

function withStates(states: readonly SiteBuildMapSection["state"][]): SiteBuildMapSection[] {
	return SECTIONS.map((section, index) => ({ ...section, state: states[index] ?? section.state }));
}

function slots(container: HTMLElement) {
	return Array.from(container.querySelectorAll<HTMLElement>('[data-slot="site-build-map-slot"]'));
}

describe("SiteBuildMap", () => {
	it("renders the browser bar, the page map, the status line and one chip for each section", () => {
		const { container } = render(
			<SiteBuildMap sections={SECTIONS} address="sara-cafe.tensquads.site" status="Adding 14 menu items" />,
		);
		const address = container.querySelector('[data-slot="site-build-map-address"]');
		expect(address).toHaveTextContent("sara-cafe.tensquads.site");
		expect(address).toHaveAttribute("dir", "ltr");
		expect(container.querySelector(".ts-sbm__nav")).toBeInTheDocument();
		expect(slots(container)).toHaveLength(4);
		expect(container.querySelector('[data-slot="site-build-map-status"]')).toHaveTextContent("Adding 14 menu items");
		expect(container.querySelector(".ts-sbm__live-dot")).toBeInTheDocument();
		const list = screen.getByRole("list", { name: "Site sections" });
		expect(within(list).getAllByRole("listitem")).toHaveLength(4);
	});

	it("shows each section state on the slot and in words on the chip", () => {
		const { container } = render(<SiteBuildMap sections={SECTIONS} />);
		expect(slots(container).map((slot) => slot.dataset.state)).toEqual(["done", "building", "queued", "queued"]);
		const items = within(screen.getByRole("list", { name: "Site sections" })).getAllByRole("listitem");
		expect(items[0]).toHaveTextContent("Hero: Done");
		expect(items[1]).toHaveTextContent("Menu: Building");
		expect(items[2]).toHaveTextContent("Order & checkout: Queued");
		expect(items[2]).toHaveTextContent("Order");
		expect(items.map((item) => item.dataset.state)).toEqual(["done", "building", "queued", "queued"]);
		expect(container.querySelector('[data-slot="site-build-map"]')).toHaveAttribute("data-state", "building");
	});

	it("puts the section label in a queued slot", () => {
		const { container } = render(<SiteBuildMap sections={SECTIONS} />);
		expect(slots(container)[2]).toHaveTextContent("Order & checkout");
	});

	it("defaults the first section to hero and the others to row", () => {
		const { container } = render(
			<SiteBuildMap
				sections={[
					{ id: "a", label: "A", state: "queued" },
					{ id: "b", label: "B", state: "queued" },
					{ id: "c", label: "C", state: "queued", kind: "map" },
				]}
			/>,
		);
		expect(slots(container).map((slot) => slot.dataset.kind)).toEqual(["hero", "row", "map"]);
	});

	it("draws the part boxes of each kind", () => {
		const { container } = render(
			<SiteBuildMap
				sections={[
					{ id: "a", label: "A", state: "done", kind: "hero" },
					{ id: "b", label: "B", state: "done", kind: "grid" },
					{ id: "c", label: "C", state: "done", kind: "row" },
					{ id: "d", label: "D", state: "done", kind: "map" },
				]}
			/>,
		);
		expect(slots(container).map((slot) => slot.querySelectorAll(".ts-sbm__part").length)).toEqual([4, 5, 4, 4]);
		expect(container.querySelectorAll(".ts-sbm__nav .ts-sbm__part")).toHaveLength(5);
	});

	it("builds the navigation row with the first section", () => {
		const { container, rerender } = render(<SiteBuildMap sections={withStates(["queued", "queued"])} />);
		const nav = container.querySelector(".ts-sbm__nav");
		expect(nav).toHaveAttribute("data-state", "queued");
		rerender(<SiteBuildMap sections={withStates(["building", "queued"])} />);
		expect(nav).toHaveAttribute("data-state", "building");
	});

	it("hides the page map from assistive technology", () => {
		const { container } = render(<SiteBuildMap sections={SECTIONS} />);
		expect(container.querySelector('[data-slot="site-build-map-page"]')).toHaveAttribute("aria-hidden", "true");
	});

	it("marks sections that are done on mount as settled and animates later completions", () => {
		const { container, rerender } = render(<SiteBuildMap sections={SECTIONS} />);
		expect(slots(container)[0]).toHaveAttribute("data-settled");
		expect(slots(container)[1]).not.toHaveAttribute("data-settled");
		rerender(<SiteBuildMap sections={withStates(["done", "done", "building", "queued"])} />);
		expect(slots(container)[1]).toHaveAttribute("data-state", "done");
		expect(slots(container)[1]).not.toHaveAttribute("data-settled");
		expect(slots(container)[0]).toHaveAttribute("data-settled");
	});

	it("keeps the live region silent on mount and announces a section that changes to done", () => {
		const { rerender } = render(<SiteBuildMap sections={SECTIONS} />);
		const live = screen.getByRole("status");
		expect(live).toHaveAttribute("aria-live", "polite");
		expect(live).toHaveTextContent("");
		expect(screen.getAllByRole("status")).toHaveLength(1);

		rerender(<SiteBuildMap sections={withStates(["done", "building", "queued", "queued"])} status="Still adding" />);
		expect(live).toHaveTextContent("");

		rerender(<SiteBuildMap sections={withStates(["done", "done", "building", "queued"])} />);
		expect(live).toHaveTextContent("Menu: Done");

		rerender(<SiteBuildMap sections={withStates(["done", "done", "done", "building"])} />);
		expect(live).toHaveTextContent("Order & checkout: Done");
	});

	it("requires unique OpenUI section IDs but allows repeated labels", () => {
		const menu = { id: "menu", label: "Menu", state: "building" };
		const done = { ...menu, state: "done" };
		expect(siteBuildMapPropsSchema.safeParse({ sections: [menu, done] }).success).toBe(false);
		expect(siteBuildMapPropsSchema.safeParse({ sections: [menu, { ...done, id: "other" }] }).success).toBe(true);
	});

	it("announces consecutive completions with the same label in one live region", () => {
		const first = { id: "first", label: "Menu", state: "building" } as const;
		const second = { ...first, id: "second" };
		const { rerender } = render(<SiteBuildMap sections={[first, second]} />);
		const live = screen.getByRole("status");
		const done = { ...first, state: "done" } as const;
		rerender(<SiteBuildMap sections={[done, second]} />);
		expect(live).toHaveTextContent("Menu: Done");
		const message = live.firstChild;

		rerender(<SiteBuildMap sections={[done, { ...second, state: "done" }]} />);
		expect(screen.getByRole("status")).toBe(live);
		expect(live).toHaveTextContent("Menu: Done");
		expect(live.firstChild).not.toBe(message);
	});

	it("announces in Arabic", () => {
		const ar: SiteBuildMapSection[] = [{ id: "hero", label: "الواجهة", state: "building" }];
		const { rerender } = render(<SiteBuildMap sections={ar} locale="ar" />);
		rerender(<SiteBuildMap sections={[{ id: "hero", label: "الواجهة", state: "done" }]} locale="ar" />);
		expect(screen.getByRole("status")).toHaveTextContent("الواجهة: تم");
		expect(screen.getByRole("list", { name: "أقسام الموقع" })).toBeInTheDocument();
	});

	it("draws the first six sections only", () => {
		const many = Array.from({ length: 8 }, (_, index) => ({
			id: `s${index}`,
			label: `Section ${index + 1}`,
			state: "queued" as const,
		}));
		const { container } = render(<SiteBuildMap sections={many} />);
		expect(slots(container)).toHaveLength(6);
		expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(6);
		expect(screen.queryByText("Section 7: Queued")).not.toBeInTheDocument();
	});

	it("derives a status line when the host gives none", () => {
		const { container, rerender } = render(
			<SiteBuildMap sections={withStates(["queued", "queued", "queued", "queued"])} />,
		);
		const status = container.querySelector('[data-slot="site-build-map-status"]');
		expect(status).toHaveTextContent("Waiting to start");
		expect(status).toHaveAttribute("data-state", "queued");
		rerender(<SiteBuildMap sections={withStates(["building", "queued", "queued", "queued"])} />);
		expect(status).toHaveTextContent("Building · Hero");
		rerender(<SiteBuildMap sections={withStates(["done", "queued"])} />);
		expect(status).toHaveTextContent("Next · Menu");
		rerender(<SiteBuildMap sections={SECTIONS} />);
		expect(status).toHaveTextContent("Building · Menu");
		rerender(<SiteBuildMap sections={withStates(["done", "done"])} />);
		expect(status).toHaveTextContent("Next · Order & checkout");
		rerender(<SiteBuildMap sections={withStates(["done", "done", "done", "done"])} />);
		expect(status).toHaveTextContent("All sections ready");
		expect(status).toHaveAttribute("data-state", "done");
	});

	it("names the next queued section in Arabic unless the host supplies a status", () => {
		const sections: SiteBuildMapSection[] = [
			{ id: "hero", label: "الواجهة", state: "done" },
			{ id: "menu", label: "القائمة", state: "queued" },
		];
		const { rerender } = render(<SiteBuildMap sections={sections} locale="ar" />);
		expect(screen.getByText("التالي · القائمة")).toBeInTheDocument();
		rerender(<SiteBuildMap sections={sections} locale="ar" status="اكتملت الواجهة" />);
		expect(screen.getByText("اكتملت الواجهة")).toBeInTheDocument();
	});

	it("animates status replacements even when returning to the initial text", () => {
		const waiting = withStates(["queued", "queued"]);
		const { rerender } = render(<SiteBuildMap sections={waiting} />);
		expect(screen.getByText("Waiting to start")).not.toHaveAttribute("data-changed");
		rerender(<SiteBuildMap sections={withStates(["building", "queued"])} />);
		expect(screen.getByText("Building · Hero")).toHaveAttribute("data-changed");
		rerender(<SiteBuildMap sections={waiting} />);
		expect(screen.getByText("Waiting to start")).toHaveAttribute("data-changed");
	});

	it("starts no timer", () => {
		vi.useFakeTimers();
		const { container } = render(<SiteBuildMap sections={SECTIONS} />);
		expect(vi.getTimerCount()).toBe(0);
		vi.advanceTimersByTime(10_000);
		expect(slots(container).map((slot) => slot.dataset.state)).toEqual(["done", "building", "queued", "queued"]);
	});

	it("keeps every state readable under reduced motion", () => {
		const { container } = render(
			<div data-ts-motion-reduced="">
				<SiteBuildMap sections={SECTIONS} />
			</div>,
		);
		const items = within(screen.getByRole("list")).getAllByRole("listitem");
		expect(items.map((item) => item.textContent)).toEqual([
			"HeroHero: Done",
			"MenuMenu: Building",
			"OrderOrder & checkout: Queued",
			"HoursHours & location: Queued",
		]);
		expect(slots(container)).toHaveLength(4);
	});

	it("round-trips the English and Arabic OpenUI fixtures", () => {
		const enStream = readFileSync(resolve(import.meta.dirname, "./SiteBuildMap.fixture.en.txt"), "utf8");
		const arStream = readFileSync(resolve(import.meta.dirname, "./SiteBuildMap.fixture.ar.txt"), "utf8");

		const enErrors: unknown[] = [];
		const { unmount } = render(
			<TensquadsRenderer stream={enStream} locale="en" onError={(e) => enErrors.push(...e)} />,
		);
		expect(enErrors).toEqual([]);
		expect(screen.getByText("Order & checkout: Building")).toBeInTheDocument();
		expect(screen.getByText("Building the pickup bag")).toBeInTheDocument();
		unmount();

		const arErrors: unknown[] = [];
		render(<TensquadsRenderer stream={arStream} locale="ar" onError={(e) => arErrors.push(...e)} />);
		expect(arErrors).toEqual([]);
		expect(screen.getByText("الطلب والدفع: قيد البناء")).toBeInTheDocument();
	});
});
