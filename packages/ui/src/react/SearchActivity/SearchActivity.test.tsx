import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { SearchActivity, type SearchActivityFinding, type SearchActivitySource } from "./SearchActivity.js";
import { searchActivityPropsSchema } from "./SearchActivity.openui.schema.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const LABELS = ["Maps", "Menus", "Reviews", "Social", "Delivery", "Blogs", "Trends", "News"] as const;

function sources(states: readonly SearchActivitySource["state"][]): SearchActivitySource[] {
	return states.map((state, index) => {
		const label = LABELS[index] ?? `Source ${index + 1}`;
		return { id: label.toLowerCase(), label, state };
	});
}

const WAITING = sources(["queued", "queued", "queued", "queued", "queued", "queued", "queued", "queued"]);
const READING = sources(["reading", "queued", "queued", "queued", "queued", "queued", "queued", "queued"]);
const READ = sources(["done", "reading", "queued", "queued", "queued", "queued", "queued", "queued"]);
const ALL_DONE = sources(["done", "done", "done", "done", "done", "done", "done", "done"]);
const CAFES: SearchActivityFinding = { id: "cafes", label: "9 cafés" };
const REVIEWS: SearchActivityFinding = { id: "reviews", label: "657 reviews" };

function root(container: HTMLElement) {
	const element = container.querySelector<HTMLElement>('[data-slot="search-activity"]');
	if (!element) throw new Error("SearchActivity root is missing");
	return element;
}

function pill(container: HTMLElement, label: string) {
	const element = [...container.querySelectorAll<HTMLElement>('[data-slot="search-activity-pill"]')].find(
		(candidate) => candidate.textContent === label,
	);
	if (!element) throw new Error(`Pill ${label} is missing`);
	return element;
}

function line(container: HTMLElement, index: number) {
	const element = container.querySelectorAll<SVGLineElement>(".ts-search-activity__line")[index];
	if (!element) throw new Error(`Line ${index} is missing`);
	return element;
}

describe("SearchActivity", () => {
	it("renders the search line, field, status line and findings row", () => {
		const { container } = render(
			<SearchActivity
				state="searching"
				query="specialty cafés within 3 km"
				sources={READ}
				sourceCount={5}
				status="Reading · Menus"
				findings={[CAFES]}
			/>,
		);

		const search = container.querySelector('[data-slot="search-activity-search"]');
		expect(search).toHaveTextContent("specialty cafés within 3 km");
		expect(search?.querySelector(".ts-motion-wheels")).not.toBeNull();
		expect(screen.getByText("5 sources", { selector: ".ts-motion-sr-text" })).toBeInTheDocument();

		const field = container.querySelector('[data-slot="search-activity-field"]');
		expect(field).toHaveAttribute("aria-hidden", "true");
		expect(field?.querySelector('[data-slot="search-activity-hub"]')).not.toBeNull();
		expect(field?.querySelectorAll('[data-slot="search-activity-pill"]')).toHaveLength(8);
		expect(field?.querySelectorAll(".ts-search-activity__dot")).toHaveLength(10);
		expect(
			[...(field?.querySelectorAll('[data-slot="search-activity-pill"]') ?? [])].map((el) =>
				el.getAttribute("data-place"),
			),
		).toEqual(["0", "1", "2", "3", "4", "5", "6", "7"]);

		expect(container.querySelector('[data-slot="search-activity-status"]')).toHaveTextContent("Reading · Menus");
		const findings = screen.getByRole("list", { name: "Found so far" });
		expect(within(findings).getByText("9 cafés")).toBeInTheDocument();
	});

	it("shows the waiting state with quiet sources and no drawn lines", () => {
		const { container } = render(<SearchActivity state="searching" sources={WAITING} />);
		expect(root(container)).toHaveAttribute("data-state", "searching");
		expect(root(container)).not.toHaveAttribute("data-reading");
		for (const label of LABELS) expect(pill(container, label)).toHaveAttribute("data-state", "queued");
		expect(line(container, 0)).toHaveAttribute("data-state", "queued");
		expect(container.querySelectorAll(".ts-search-activity__packet")).toHaveLength(0);
		expect(container.querySelector('[data-slot="search-activity-status"]')).toHaveTextContent("Searching");
		expect(screen.getByText("0 sources", { selector: ".ts-motion-sr-text" })).toBeInTheDocument();
	});

	it("marks a reading source with travelling dots and a beating hub", () => {
		const { container } = render(<SearchActivity state="searching" query="cafés" sources={READING} />);
		expect(root(container)).toHaveAttribute("data-reading", "");
		expect(pill(container, "Maps")).toHaveAttribute("data-state", "reading");
		expect(line(container, 0)).toHaveAttribute("data-state", "reading");
		expect(container.querySelectorAll(".ts-search-activity__packet")).toHaveLength(2);
	});

	it("loops nothing when the search is done", () => {
		const { container } = render(
			<SearchActivity state="done" query="cafés" sources={ALL_DONE} findings={[CAFES, REVIEWS]} />,
		);
		expect(root(container)).toHaveAttribute("data-state", "done");
		expect(root(container)).not.toHaveAttribute("data-reading");
		expect(container.querySelectorAll(".ts-search-activity__packet")).toHaveLength(0);
		expect(container.querySelector('[data-slot="search-activity-status"]')).toHaveTextContent("Search done");
		expect(screen.getByText("8 sources", { selector: ".ts-motion-sr-text" })).toBeInTheDocument();
	});

	it("names every source and its state in words in a list", () => {
		render(<SearchActivity state="searching" sources={READ} />);
		const list = screen.getByRole("list", { name: "Sources" });
		const items = within(list).getAllByRole("listitem");
		expect(items.map((item) => item.textContent)).toEqual([
			"Maps: Done",
			"Menus: Reading",
			"Reviews: Waiting",
			"Social: Waiting",
			"Delivery: Waiting",
			"Blogs: Waiting",
			"Trends: Waiting",
			"News: Waiting",
		]);
	});

	it("draws only the first eight sources and lists all of them", () => {
		const ten = sources(["done", "done", "done", "done", "done", "done", "done", "done", "queued", "queued"]);
		const { container } = render(<SearchActivity state="searching" sources={ten} />);
		expect(container.querySelectorAll('[data-slot="search-activity-pill"]')).toHaveLength(8);
		expect(container.querySelectorAll(".ts-search-activity__line")).toHaveLength(8);
		expect(screen.queryByText("Source 9", { selector: ".ts-search-activity__pill-label" })).toBeNull();
		expect(within(screen.getByRole("list", { name: "Sources" })).getAllByRole("listitem")).toHaveLength(10);
	});

	it("keeps the hub still when only the ninth source reads", () => {
		const ninth = { id: "extra", label: "Extra", state: "reading" } as const;
		const { container, rerender } = render(<SearchActivity state="searching" sources={[...WAITING, ninth]} />);
		expect(root(container)).not.toHaveAttribute("data-reading");
		expect(container.querySelectorAll(".ts-search-activity__beat")).toHaveLength(0);
		rerender(<SearchActivity state="searching" sources={[ninth, ...WAITING]} />);
		expect(root(container)).toHaveAttribute("data-reading", "");
		expect(container.querySelectorAll(".ts-search-activity__beat")).toHaveLength(2);
		rerender(<SearchActivity state="done" sources={[ninth, ...WAITING]} />);
		expect(root(container)).not.toHaveAttribute("data-reading");
		expect(container.querySelectorAll(".ts-search-activity__beat, .ts-search-activity__packet")).toHaveLength(0);
	});

	it("skips completion motion when a done source enters or returns to the first eight", () => {
		const extra = { id: "extra", label: "Extra", state: "queued" } as const;
		const done = { ...extra, state: "done" } as const;
		const { container, rerender } = render(<SearchActivity state="searching" sources={[...WAITING, extra]} />);
		rerender(<SearchActivity state="searching" sources={[...WAITING, done]} />);
		expect(screen.getByText("Extra: Done")).toBeInTheDocument();
		expect(screen.getByText("1 source", { selector: ".ts-motion-sr-text" })).toBeInTheDocument();

		rerender(<SearchActivity state="searching" sources={[done, ...WAITING]} />);
		expect(pill(container, "Extra")).toHaveAttribute("data-state", "done");
		expect(pill(container, "Extra")).not.toHaveAttribute("data-from");
		expect(line(container, 0)).not.toHaveAttribute("data-from");

		rerender(<SearchActivity state="searching" sources={[extra, ...WAITING]} />);
		rerender(<SearchActivity state="searching" sources={[done, ...WAITING]} />);
		expect(pill(container, "Extra")).toHaveAttribute("data-from", "queued");
		expect(line(container, 0)).toHaveAttribute("data-from", "queued");
		rerender(<SearchActivity state="searching" sources={[...WAITING, done]} />);
		rerender(<SearchActivity state="searching" sources={[done, ...WAITING]} />);
		expect(pill(container, "Extra")).not.toHaveAttribute("data-from");
		expect(line(container, 0)).not.toHaveAttribute("data-from");
	});

	it("rejects conflicting source IDs in OpenUI and renders one source in React", () => {
		const duplicates = [...WAITING, ...READING];
		expect(searchActivityPropsSchema.safeParse({ state: "searching", sources: duplicates }).success).toBe(false);
		const { container, rerender } = render(<SearchActivity state="searching" sources={duplicates} />);
		expect(pill(container, "Maps")).toHaveAttribute("data-state", "reading");
		expect(screen.getAllByRole("listitem")).toHaveLength(8);
		rerender(<SearchActivity state="searching" sources={READ} />);
		expect(pill(container, "Maps")).toHaveAttribute("data-from", "reading");
	});

	it("rejects duplicate finding IDs in OpenUI and announces a repeated finding once in React", () => {
		const props = { state: "searching", sources: READ, findings: [CAFES, CAFES] } as const;
		expect(searchActivityPropsSchema.safeParse(props).success).toBe(false);
		const { rerender } = render(<SearchActivity state="searching" sources={READ} />);
		rerender(<SearchActivity {...props} />);
		expect(screen.getByRole("status")).toHaveTextContent(/^Found: 9 cafés$/);
		expect(within(screen.getByRole("list", { name: "Found so far" })).getAllByRole("listitem")).toHaveLength(1);
	});

	it("plays a transition only for a change seen after mount", () => {
		const { container, rerender } = render(<SearchActivity state="searching" sources={WAITING} />);
		expect(pill(container, "Maps")).not.toHaveAttribute("data-from");
		expect(line(container, 0)).not.toHaveAttribute("data-from");

		rerender(<SearchActivity state="searching" sources={READING} />);
		expect(pill(container, "Maps")).toHaveAttribute("data-from", "queued");
		expect(line(container, 0)).toHaveAttribute("data-from", "queued");

		rerender(<SearchActivity state="searching" sources={READ} />);
		expect(pill(container, "Maps")).toHaveAttribute("data-state", "done");
		expect(pill(container, "Maps")).toHaveAttribute("data-from", "reading");
		expect(pill(container, "Menus")).toHaveAttribute("data-from", "queued");
	});

	it("forgets transitions when a source returns to queued or leaves the list", () => {
		const { container, rerender } = render(<SearchActivity state="searching" sources={READ} />);
		rerender(<SearchActivity state="searching" sources={WAITING} />);
		for (const mark of [pill(container, "Maps"), pill(container, "Menus"), line(container, 0), line(container, 1)]) {
			expect(mark).not.toHaveAttribute("data-from");
		}
		rerender(<SearchActivity state="searching" sources={READING} />);
		expect(line(container, 0)).toHaveAttribute("data-from", "queued");
		rerender(<SearchActivity state="searching" sources={[]} />);
		rerender(<SearchActivity state="searching" sources={READ} />);
		expect(pill(container, "Maps")).not.toHaveAttribute("data-from");
		expect(line(container, 0)).not.toHaveAttribute("data-from");
	});

	it("does not replay sources that arrive already done", () => {
		const { container, rerender } = render(<SearchActivity state="searching" sources={sources(["done"])} />);
		expect(pill(container, "Maps")).not.toHaveAttribute("data-from");
		rerender(<SearchActivity state="searching" sources={sources(["done", "done"])} />);
		expect(pill(container, "Maps")).not.toHaveAttribute("data-from");
		expect(pill(container, "Menus")).not.toHaveAttribute("data-from");
		expect(line(container, 1)).not.toHaveAttribute("data-from");
	});

	it("types a new query and grows the ring once per query change", () => {
		const { container, rerender } = render(<SearchActivity state="searching" query="cafés" sources={WAITING} />);
		expect(container.querySelector('[data-slot="search-activity-query"]')).not.toHaveAttribute("data-typing");
		expect(container.querySelector(".ts-search-activity__ring")).toBeNull();

		rerender(<SearchActivity state="searching" query="café reviews" sources={WAITING} />);
		const query = container.querySelector('[data-slot="search-activity-query"]');
		expect(query).toHaveAttribute("data-typing", "");
		expect(query).toHaveTextContent("café reviews");
		expect(container.querySelectorAll(".ts-search-activity__ring")).toHaveLength(1);
		expect(container.querySelector(".ts-search-activity__caret")).not.toBeNull();
		const ring = container.querySelector(".ts-search-activity__ring");

		rerender(<SearchActivity state="searching" query="café reviews" sources={READING} />);
		expect(container.querySelector(".ts-search-activity__ring")).toBe(ring);

		rerender(<SearchActivity state="searching" query="café reviews, weekday peaks" sources={READING} />);
		const queries = container.querySelectorAll('[data-slot="search-activity-query"]');
		expect(queries).toHaveLength(1);
		expect(queries[0]?.textContent).toBe("café reviews, weekday peaks");
		expect(container.querySelectorAll(".ts-search-activity__caret")).toHaveLength(1);
	});

	it("cancels the ring and flashes on reset and starts them once on replay", () => {
		const waiting = <SearchActivity state="searching" sources={WAITING} />;
		const search = <SearchActivity state="searching" sources={WAITING} query="cafés" />;
		const { container, rerender } = render(waiting);
		const rings = () => container.querySelectorAll(".ts-search-activity__ring");
		const flashes = () => container.querySelectorAll(".ts-search-activity__dot[data-play]");
		rerender(search);
		expect(rings()).toHaveLength(1);
		expect(flashes()).toHaveLength(10);
		rerender(waiting);
		expect(rings()).toHaveLength(0);
		expect(flashes()).toHaveLength(0);
		rerender(search);
		expect(rings()).toHaveLength(1);
		expect(flashes()).toHaveLength(10);
		const ring = rings()[0];
		rerender(<SearchActivity state="searching" sources={READING} query="cafés" />);
		expect(rings()[0]).toBe(ring);
	});

	it("pops in only findings that arrive after mount", () => {
		const { container, rerender } = render(<SearchActivity state="searching" sources={READ} findings={[CAFES]} />);
		const chip = (label: string) =>
			[...container.querySelectorAll('[data-slot="search-activity-finding"]')].find(
				(el) => el.textContent === label,
			);
		expect(chip("9 cafés")).not.toHaveAttribute("data-play");

		rerender(<SearchActivity state="searching" sources={READ} findings={[CAFES, REVIEWS]} />);
		expect(chip("9 cafés")).not.toHaveAttribute("data-play");
		expect(chip("657 reviews")).toHaveAttribute("data-play", "");
	});

	it("rises the status text only when it changes", () => {
		const { container, rerender } = render(
			<SearchActivity state="searching" sources={READ} status="Reading · Maps" />,
		);
		const text = () => container.querySelector(".ts-search-activity__status-text");
		expect(text()).not.toHaveAttribute("data-play");
		rerender(<SearchActivity state="searching" sources={READ} status="Reading · Menus" />);
		expect(text()).toHaveAttribute("data-play", "");
		expect(text()).toHaveTextContent("Reading · Menus");
	});

	describe("live region", () => {
		it("is one polite region that is silent on mount", () => {
			const { container } = render(
				<SearchActivity state="done" sources={ALL_DONE} findings={[CAFES, REVIEWS]} status="Report ready" />,
			);
			expect(container.querySelectorAll("[aria-live]")).toHaveLength(1);
			expect(container.querySelector("[aria-live]")).toHaveAttribute("role", "status");
			expect(screen.getByRole("status")).toHaveTextContent("");
		});

		it("announces a new finding and the change to done", () => {
			const { rerender } = render(<SearchActivity state="searching" sources={READ} findings={[]} />);
			const status = screen.getByRole("status");

			rerender(<SearchActivity state="searching" sources={READ} sourceCount={3} />);
			expect(status).toHaveTextContent("");

			rerender(<SearchActivity state="searching" sources={READ} findings={[CAFES]} />);
			expect(status).toHaveTextContent("Found: 9 cafés");

			rerender(<SearchActivity state="searching" sources={ALL_DONE} findings={[CAFES]} />);
			expect(status).toHaveTextContent("Found: 9 cafés");

			rerender(<SearchActivity state="done" sources={ALL_DONE} findings={[CAFES, REVIEWS]} />);
			expect(status).toHaveTextContent("Found: 657 reviews. Search done");
		});

		it("announces consecutive findings with equal labels in the same live region", () => {
			const { container, rerender } = render(<SearchActivity state="searching" sources={READ} />);
			const live = screen.getByRole("status");
			rerender(<SearchActivity state="searching" sources={READ} findings={[CAFES]} />);
			expect(live).toHaveTextContent(/^Found: 9 cafés$/);
			const first = live.firstChild;

			const findings = [CAFES, { ...CAFES, id: "nearby" }];
			rerender(<SearchActivity state="searching" sources={READ} findings={findings} />);
			expect(container.querySelectorAll("[aria-live]")).toHaveLength(1);
			expect(screen.getByRole("status")).toBe(live);
			expect(live).toHaveTextContent(/^Found: 9 cafés$/);
			expect(live.firstChild).not.toBe(first);

			const second = live.firstChild;
			rerender(<SearchActivity state="searching" sources={READ} findings={findings} sourceCount={5} />);
			expect(live.firstChild).toBe(second);
		});

		it("clears the live region on reset so the same finding can be announced again", () => {
			const waiting = <SearchActivity state="searching" sources={WAITING} />;
			const found = <SearchActivity state="searching" sources={READ} findings={[CAFES]} />;
			const { rerender } = render(waiting);
			const status = screen.getByRole("status");
			rerender(found);
			expect(status).toHaveTextContent("Found: 9 cafés");
			rerender(waiting);
			expect(status).toBeEmptyDOMElement();
			rerender(found);
			expect(status).toHaveTextContent("Found: 9 cafés");
			rerender(<SearchActivity state="done" sources={ALL_DONE} findings={[CAFES]} />);
			expect(status).toHaveTextContent("Search done");
			rerender(found);
			expect(status).toBeEmptyDOMElement();
		});

		it("announces in Arabic", () => {
			const { rerender } = render(<SearchActivity state="searching" sources={READ} locale="ar" />);
			rerender(
				<SearchActivity state="done" sources={ALL_DONE} findings={[{ id: "c", label: "٩ مقاهٍ" }]} locale="ar" />,
			);
			expect(screen.getByRole("status")).toHaveTextContent("تم العثور على: ٩ مقاهٍ، اكتمل البحث");
		});
	});

	describe("source count", () => {
		const text = (count: number, locale: "en" | "ar") => {
			const { container, unmount } = render(
				<SearchActivity state="searching" sources={WAITING} sourceCount={count} locale={locale} />,
			);
			const value = container.querySelector('[data-slot="search-activity-count"] .ts-motion-sr-text')?.textContent;
			unmount();
			return value;
		};

		it("uses the English singular and plural", () => {
			expect(text(0, "en")).toBe("0 sources");
			expect(text(1, "en")).toBe("1 source");
			expect(text(41, "en")).toBe("41 sources");
		});

		it("uses the Arabic plural forms and Arabic-Indic digits", () => {
			expect(text(0, "ar")).toBe("٠ مصدر");
			expect(text(1, "ar")).toBe("مصدر واحد");
			expect(text(2, "ar")).toBe("مصدران");
			expect(text(5, "ar")).toBe("٥ مصادر");
			expect(text(41, "ar")).toBe("٤١ مصدرًا");
			expect(text(100, "ar")).toBe("١٠٠ مصدر");
		});

		it("rolls the digits without a live region and reads the count once", () => {
			const { container, rerender } = render(<SearchActivity state="searching" sources={WAITING} sourceCount={9} />);
			rerender(<SearchActivity state="searching" sources={WAITING} sourceCount={16} />);
			const count = container.querySelector('[data-slot="search-activity-count"]');
			const visual = count?.querySelector(".ts-search-activity__count-visual");
			expect(visual).toHaveAttribute("aria-hidden", "true");
			expect(visual?.querySelector(".ts-motion-wheels")).not.toBeNull();
			expect(count?.querySelectorAll("[aria-live]")).toHaveLength(0);
			expect(count?.querySelector(":scope > .ts-motion-sr-text")).toHaveTextContent("16 sources");
			rerender(<SearchActivity state="searching" sources={WAITING} sourceCount={0} />);
			expect(count?.querySelector(":scope > .ts-motion-sr-text")).toHaveTextContent("0 sources");
			expect(visual?.querySelector(".ts-motion-rolling-text")).toHaveTextContent(/^0$/);
			expect(visual?.querySelectorAll(".ts-motion-wheel")).toHaveLength(1);
		});

		it("counts done sources when sourceCount is absent", () => {
			render(<SearchActivity state="searching" sources={READ} />);
			expect(screen.getByText("1 source", { selector: ".ts-motion-sr-text" })).toBeInTheDocument();
		});

		it("accepts a custom count label", () => {
			render(
				<SearchActivity
					state="searching"
					sources={WAITING}
					sourceCount={3}
					labels={{ sourceCount: (count) => `${count} sites read` }}
				/>,
			);
			expect(screen.getByText("3 sites read", { selector: ".ts-motion-sr-text" })).toBeInTheDocument();
		});
	});

	it("starts no timer of its own", () => {
		vi.useFakeTimers();
		const { rerender } = render(<SearchActivity state="searching" query="cafés" sources={WAITING} />);
		rerender(<SearchActivity state="searching" query="café reviews" sources={READING} findings={[CAFES]} />);
		rerender(<SearchActivity state="done" query="café reviews" sources={ALL_DONE} findings={[CAFES]} />);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("keeps every state readable under reduced motion", () => {
		const { container } = render(
			<div data-ts-motion-reduced="">
				<SearchActivity
					state="searching"
					query="cafés"
					sources={READ}
					findings={[CAFES]}
					status="Reading · Menus"
				/>
			</div>,
		);
		expect(container.querySelector('[data-slot="search-activity-query"]')).toHaveTextContent("cafés");
		expect(within(screen.getByRole("list", { name: "Sources" })).getAllByRole("listitem")).toHaveLength(8);
		expect(container.querySelector('[data-slot="search-activity-status"]')).toHaveTextContent("Reading · Menus");
	});

	it("forwards div props", () => {
		const { container } = render(
			<SearchActivity state="searching" sources={WAITING} className="custom" aria-label="Web search" id="search" />,
		);
		expect(root(container)).toHaveClass("ts-search-activity", "custom");
		expect(root(container)).toHaveAttribute("id", "search");
		expect(root(container)).toHaveAttribute("aria-label", "Web search");
	});

	it("round-trips the English and Arabic OpenUI fixtures", () => {
		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(resolve(import.meta.dirname, `./SearchActivity.fixture.${locale}.txt`), "utf8");
			const errors: unknown[] = [];
			const { container, unmount } = render(
				<TensquadsRenderer stream={stream} locale={locale} onError={(e) => errors.push(...e)} />,
			);
			expect(errors).toEqual([]);
			expect(root(container)).toHaveAttribute("data-state", "searching");
			expect(container.querySelectorAll('[data-slot="search-activity-pill"]')).toHaveLength(8);
			expect(container.querySelectorAll('[data-slot="search-activity-finding"]')).toHaveLength(1);
			expect(screen.getByRole("status")).toHaveTextContent("");
			unmount();
		}
	});

	it("shows and announces each streamed finding only when its label is complete", () => {
		const head = 'root = SearchActivity("searching", [{"id":"maps","label":"Maps","state":"reading"}]';
		const { container, rerender } = render(<TensquadsRenderer stream={`${head})`} locale="en" isStreaming />);
		const status = screen.getByRole("status");
		const chips = () =>
			Array.from(container.querySelectorAll('[data-slot="search-activity-finding"]'), (chip) => chip.textContent);

		const first = `${head}, "cafés", 1, "Reading", [{"id":"reviews","label":"6`;
		rerender(<TensquadsRenderer stream={first} locale="en" isStreaming />);
		expect(chips()).toEqual([]);
		expect(status).toBeEmptyDOMElement();

		const second = `${first}57 reviews"},{"id":"cafes","label":"9`;
		rerender(<TensquadsRenderer stream={second} locale="en" isStreaming />);
		expect(chips()).toEqual(["657 reviews"]);
		expect(status).toHaveTextContent(/^Found: 657 reviews$/);

		const complete = `${second} cafés"}])`;
		rerender(<TensquadsRenderer stream={complete} locale="en" isStreaming />);
		expect(chips()).toEqual(["657 reviews", "9 cafés"]);
		expect(status).toHaveTextContent(/^Found: 9 cafés$/);

		rerender(<TensquadsRenderer stream={complete} locale="en" />);
		expect(chips()).toEqual(["657 reviews", "9 cafés"]);
		expect(status).toHaveTextContent(/^Found: 9 cafés$/);
	});

	it("does not replay done sources when stream arguments arrive late", () => {
		const head =
			'root = SearchActivity("searching", [{"id": "maps", "label": "Maps", "state": "done"}, {"id": "menus", "label": "Menus", "state": "reading"}]';
		const { container, rerender } = render(<TensquadsRenderer stream={`${head})`} locale="en" isStreaming />);
		rerender(
			<TensquadsRenderer
				stream={`${head}, "cafés", 1, "Reading · Menus", [{"id": "cafes", "label": "9 cafés"}])`}
				locale="en"
				isStreaming
			/>,
		);
		expect(pill(container, "Maps")).not.toHaveAttribute("data-from");
		expect(pill(container, "Menus")).not.toHaveAttribute("data-from");
		expect(line(container, 0)).not.toHaveAttribute("data-from");
	});
});
