import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createParser } from "@openuidev/lang-core";
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary } from "./library.js";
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

	it("parses and renders the exact multi-component OpenUI example from README.md", async () => {
		const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
		const clientSection = readme.split("## OpenUI client")[1]?.split("## OpenUI server")[0] ?? "";
		const match = clientSection.match(/```openui\n([\s\S]*?)\n```/);
		const stream = match?.[1]?.trim();
		expect(stream).toBeTruthy();

		const parsed = createParser(createTensquadsLibrary("en").toJSONSchema()).parse(stream!);
		expect(parsed.meta.errors).toEqual([]);
		expect(parsed.root?.typeName).toBe("Card");

		const onError = vi.fn();
		const view = render(<TensquadsRenderer stream={stream!} locale="en" onError={onError} />);
		expect(view.getByText("Store summary")).toBeInTheDocument();
		expect(view.getByText("Today")).toBeInTheDocument();
		expect(view.getByText("Ready")).toBeInTheDocument();
		expect(view.getByText("142")).toBeInTheDocument();
		await waitFor(() => {
			expect(onError).toHaveBeenLastCalledWith([]);
		});
	});
});

describe("OpenUI locale context fallback", () => {
	it("ApprovalCard falls back to OpenUILocaleContext and honors explicit locale", () => {
		const omitted = 'root = ApprovalCard("a1", "refund", "Refund order 1042", "sha256:1")';
		const explicit = 'root = ApprovalCard("a1", "refund", "Refund order 1042", "sha256:1", null, null, null, "en")';
		const view = render(<TensquadsRenderer stream={omitted} locale="ar" />);
		expect(view.getByRole("button", { name: "موافقة" })).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicit} locale="ar" />);
		expect(view.getByRole("button", { name: "Approve" })).toBeInTheDocument();
	});

	it("BarChart falls back to OpenUILocaleContext and honors explicit locale", () => {
		const omitted = 'root = BarChart([{label: "Mon", value: 12}])';
		const explicit = 'root = BarChart([{label: "Mon", value: 12}], null, null, null, "en")';
		const view = render(<TensquadsRenderer stream={omitted} locale="ar" />);
		expect(view.getByText(/رسم بياني/)).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicit} locale="ar" />);
		expect(view.getByText(/Chart/)).toBeInTheDocument();
	});

	it("BulkGeneration falls back to OpenUILocaleContext and honors explicit locale", () => {
		const rows = '[{id: "r1", name: "Kettle", status: "done", output: "Updated"}]';
		const omitted = `root = BulkGeneration("Catalog", "Rewrite copy", ${rows})`;
		const explicit = `root = BulkGeneration("Catalog", "Rewrite copy", ${rows}, "review", null, null, "en")`;
		const view = render(<TensquadsRenderer stream={omitted} locale="ar" />);
		expect(view.getByText("مراجعة")).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicit} locale="ar" />);
		expect(view.getByText("Review")).toBeInTheDocument();
	});

	it("ChatLauncher falls back to OpenUILocaleContext and honors explicit locale", () => {
		const omitted = "root = ChatLauncher()";
		const explicit = 'root = ChatLauncher(null, null, "en")';
		const view = render(<TensquadsRenderer stream={omitted} locale="ar" />);
		expect(view.getByRole("button", { name: "اسأل بيترا" })).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicit} locale="ar" />);
		expect(view.getByRole("button", { name: "Ask Petra" })).toBeInTheDocument();
	});

	it("Distribution falls back to OpenUILocaleContext and honors explicit locale", () => {
		const omitted = 'root = Distribution([{label: "Direct", value: 40}])';
		const explicit = 'root = Distribution([{label: "Direct", value: 40}], null, "en")';
		const view = render(<TensquadsRenderer stream={omitted} locale="ar" />);
		expect(view.getByText(/التوزيع/)).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicit} locale="ar" />);
		expect(view.getByText(/Distribution/)).toBeInTheDocument();
	});

	it("RecordTable falls back to OpenUILocaleContext and honors explicit locale", () => {
		const cols = '[{id: "price", header: "Price", type: "currency", currency: "SAR", currencyInHeader: true}]';
		const rows = '[{id: "p1", cells: {price: 120}}]';
		const omitted = `root = RecordTable("Catalog", ${cols}, ${rows})`;
		const explicit = `root = RecordTable("Catalog", ${cols}, ${rows}, null, "en")`;
		const view = render(<TensquadsRenderer stream={omitted} locale="ar" />);
		expect(view.getByText(/ر\.س\./)).toBeInTheDocument();
		expect(view.getByText(/١٢٠/)).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicit} locale="ar" />);
		expect(view.getByText(/SAR/)).toBeInTheDocument();
		expect(view.getByText(/120/)).toBeInTheDocument();
	});

	it("Squadmate falls back to OpenUILocaleContext and honors explicit locale", () => {
		const omitted = 'root = Squadmate("petra", "planning")';
		const explicit = 'root = Squadmate("petra", "planning", 64, "en")';
		const view = render(<TensquadsRenderer stream={omitted} locale="ar" />);
		expect(view.getByRole("img", { name: "بترا، تخطيط" })).toBeInTheDocument();
		view.rerender(<TensquadsRenderer stream={explicit} locale="ar" />);
		expect(view.getByRole("img", { name: "Petra, Planning" })).toBeInTheDocument();
	});
});
