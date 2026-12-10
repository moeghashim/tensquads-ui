import { createParser } from "@openuidev/lang-core";
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createServerLibrary } from "./server/registry.js";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

afterEach(cleanup);

describe("TensquadsRenderer", () => {
	it("calls onError with an empty array on a valid stream render", async () => {
		const onError = vi.fn();
		const { getByText } = render(
			<TensquadsRenderer stream='root = Badge("Ready", "success")' locale="en" onError={onError} />,
		);
		expect(getByText("Ready")).toBeInTheDocument();
		await waitFor(() => {
			expect(onError).toHaveBeenCalledWith([]);
		});
	});
	it.each(["en", "ar"] as const)("renders the documented ApprovalCard amount position in %s", (locale) => {
		const stream = `root = ApprovalCard("approval_42", "refund", "Refund order 1042", "sha256:42", null, null, {refund: "Refund"}, "${locale}", null, null, 42000000)`;
		const parsed = createParser(createServerLibrary(locale).toJSONSchema()).parse(stream);
		expect(parsed.meta.errors).toEqual([]);
		expect(parsed.root).toBeTruthy();
		const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
		expect(view.getByText(locale === "en" ? "$42.00" : /٤٢٫٠٠/)).toBeInTheDocument();
	});

	it.each(["en", "ar"] as const)("rejects an ApprovalCard amount in the actionLabels slot in %s", (locale) => {
		const stream = `root = ApprovalCard("approval_42", "refund", "Refund order 1042", "sha256:42", null, null, 42000000, "${locale}", null, null, {refund: "Refund"})`;
		const parsed = createParser(createServerLibrary(locale).toJSONSchema()).parse(stream);
		expect(parsed.meta.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ component: "ApprovalCard", path: "/actionLabels", code: "type-mismatch" }),
			]),
		);
	});

	it("renders StageTrack with trailing optional arguments omitted", () => {
		const stream = 'root = StageTrack([{id: "idea", label: "Idea"}], "idea")';
		const parsed = createParser(createServerLibrary("en").toJSONSchema()).parse(stream);
		expect(parsed.meta.errors).toEqual([]);
		const view = render(<TensquadsRenderer stream={stream} />);
		expect(view.getByRole("region", { name: "Stage progress" })).toBeInTheDocument();
		expect(view.getByRole("listitem", { name: "Idea, current" })).toHaveAttribute("aria-current", "step");
	});

	it("skips the optional StageTrack title with null before ownerTag", () => {
		const stream = 'root = StageTrack([{id: "idea", label: "Idea"}], "idea", null, "Petra · Planning")';
		const parsed = createParser(createServerLibrary("en").toJSONSchema()).parse(stream);
		expect(parsed.meta.errors).toEqual([]);
		const view = render(<TensquadsRenderer stream={stream} />);
		expect(view.getByRole("region", { name: "Stage progress" })).toBeInTheDocument();
		expect(view.getByText("Petra · Planning")).toBeInTheDocument();
		expect(view.queryByRole("heading")).not.toBeInTheDocument();
	});

	it("preserves CompetitorMap null radius and selection semantics from its component contract", () => {
		const places =
			'[{id: "cafe", number: 1, name: "Corner Cafe", position: {x: 30, y: 40}, details: {badge: "Nearby"}}]';
		const spot = '{position: {x: 50, y: 50}, label: "Your spot"}';
		const omitted = `root = CompetitorMap(${places}, ${spot})`;
		const explicitNull = `root = CompetitorMap(${places}, ${spot}, null, null, "District")`;
		const parser = createParser(createServerLibrary("en").toJSONSchema());
		expect(parser.parse(omitted).meta.errors).toEqual([]);
		const parsed = parser.parse(explicitNull);
		expect(parsed.meta.errors).toEqual([]);
		expect(parsed.root).toMatchObject({ props: { radius: null, selectedId: null, areaLabel: "District" } });
		const view = render(<TensquadsRenderer stream={omitted} />);
		expect(view.container.querySelector("circle.ts-competitor-map__radius")).toBeInTheDocument();
		expect(view.getByRole("button", { name: "1, Corner Cafe" })).toHaveAttribute("aria-pressed", "true");
		expect(view.getByText("Nearby")).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicitNull} />);
		expect(view.getByRole("region", { name: "District" })).toBeInTheDocument();
		expect(view.container.querySelector("circle.ts-competitor-map__radius")).not.toBeInTheDocument();
		expect(view.getByRole("button", { name: "1, Corner Cafe" })).toHaveAttribute("aria-pressed", "false");
		expect(view.queryByText("Nearby")).not.toBeInTheDocument();
	});

	it("applies the documented default Badge tone for a null argument", () => {
		const stream = 'root = Badge("Ready", null)';
		const parsed = createParser(createServerLibrary("en").toJSONSchema()).parse(stream);
		expect(parsed.meta.errors).toEqual([]);
		expect(parsed.root).toMatchObject({ props: { label: "Ready", tone: "default" } });
		const view = render(<TensquadsRenderer stream={stream} />);
		expect(view.getByText("Ready")).toHaveClass("ts-badge--default");
	});
});
