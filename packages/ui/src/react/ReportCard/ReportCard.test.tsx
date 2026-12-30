import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../../openui/registry.js";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { ChatReply } from "../ChatReply/ChatReply.js";
import { ReportDataProvider, type ReportSummary } from "./context.js";
import { ReportCard } from "./ReportCard.js";

afterEach(cleanup);

const REPORTS: ReportSummary[] = [
	{ id: "olaya-burgers", title: "Burger places near you", description: "Your price is right.", date: "2026-12-28" },
	{ id: "olaya-coffee", title: "مقاهي العليا", date: "2026-12-28", squadmate: "petra" },
];

const UNKNOWN = { en: "This report is not available.", ar: "هذا التقرير غير متاح." };
const OPEN = { en: "Open full report", ar: "افتح التقرير الكامل" };

const program = (id: string) => `root = ReportCard("${id}")`;
const reply = (id: string) => `Here is the study.\n\n\`\`\`openui\n${program(id)}\n\`\`\``;

describe("ReportCard", () => {
	it.each([
		["en", "Machu · 28 December 2026"],
		["ar", "ماتشو، ٢٨ ديسمبر ٢٠٢٦"],
	] as const)("shows the report and names its one button with the title (%s)", (locale, meta) => {
		const onOpen = vi.fn();
		const view = render(
			<ReportCard title="Burgers" description="Words." date="2026-12-28" onOpen={onOpen} locale={locale} />,
		);
		expect(screen.getByRole("heading", { name: "Burgers" })).toBeTruthy();
		expect(screen.getByText("Words.")).toBeTruthy();
		expect(view.container.textContent).toContain(meta);
		expect(view.container.querySelector("article")?.getAttribute("dir")).toBe(locale === "ar" ? "rtl" : "ltr");
		// The face is decoration: the name is in the text.
		expect(screen.queryByRole("img")).toBeNull();
		expect(screen.queryByRole("link")).toBeNull();
		const button = screen.getByRole("button", { name: `${OPEN[locale]}: Burgers` });
		expect(screen.getAllByRole("button")).toEqual([button]);
		expect(button.textContent).toBe(OPEN[locale]);
		fireEvent.click(button);
		expect(onOpen).toHaveBeenCalledOnce();
	});

	it("is a link with href, with the label of the host", () => {
		render(<ReportCard title="Burgers" href="/reports/1" actionLabel="Read it" onOpen={() => {}} />);
		const link = screen.getByRole("link", { name: "Read it: Burgers" });
		expect(link.getAttribute("href")).toBe("/reports/1");
		expect(screen.queryByRole("button")).toBeNull();
		link.focus();
		expect(document.activeElement).toBe(link);
	});

	it("has no control without href or onOpen, and shows another date as written", () => {
		render(<ReportCard title="Burgers" date="2026-02-31" />);
		expect(screen.queryByRole("button")).toBeNull();
		expect(screen.queryByRole("link")).toBeNull();
		expect(screen.getByText("Machu · 2026-02-31")).toBeTruthy();
	});
});

describe("ReportCard in OpenUI", () => {
	const draw = (stream: string, props: { locale?: "en" | "ar"; isStreaming?: boolean; onOpen?: () => void } = {}) => (
		<ReportDataProvider reports={REPORTS} onOpen={props.onOpen ?? (() => {})}>
			<TensquadsRenderer stream={stream} locale={props.locale ?? "en"} isStreaming={props.isStreaming} />
		</ReportDataProvider>
	);

	it.each(["en", "ar"] as const)("takes every word from the host and opens by id (%s)", async (locale) => {
		const onOpen = vi.fn();
		render(draw(program("olaya-burgers"), { locale, onOpen }));
		const button = await screen.findByRole("button", { name: `${OPEN[locale]}: Burger places near you` });
		expect(screen.getByText("Your price is right.")).toBeTruthy();
		fireEvent.click(button);
		expect(onOpen).toHaveBeenCalledExactlyOnceWith("olaya-burgers");
	});

	it.each(["en", "ar"] as const)("writes one line for an id that the host does not know (%s)", async (locale) => {
		const view = render(draw(program("nothing"), { locale }));
		expect(await screen.findByText(UNKNOWN[locale])).toBeTruthy();
		expect(view.container.querySelectorAll("p")).toHaveLength(1);
		expect(screen.queryByRole("button")).toBeNull();
	});

	it("writes the same line without a provider", async () => {
		render(<TensquadsRenderer stream={program("olaya-burgers")} />);
		expect(await screen.findByText(UNKNOWN.en)).toBeTruthy();
	});

	it("draws nothing for half a program or an unknown id while the reply streams", async () => {
		const view = render(draw('root = ReportCard("olaya-bur', { isStreaming: true }));
		for (const stream of ["root = ReportCard(", program("nothing")]) {
			view.rerender(draw(stream, { isStreaming: true }));
			expect(view.container.textContent).toBe("");
		}
		view.rerender(draw(program("olaya-burgers"), { isStreaming: true }));
		expect(await screen.findByRole("button")).toBeTruthy();
	});

	it.each([
		["a locked reply", { locked: true }],
		["a disabled old reply", { disabled: true }],
	])("opens in %s and sends no turn", async (_, state) => {
		const onOpen = vi.fn();
		const onAction = vi.fn();
		render(
			<ReportDataProvider reports={REPORTS} onOpen={onOpen}>
				<ChatReply reply={reply("olaya-burgers")} onAction={onAction} {...state} />
			</ReportDataProvider>,
		);
		const button = await screen.findByRole("button", { name: "Open full report: Burger places near you" });
		expect(button.hasAttribute("disabled")).toBe(false);
		expect(button.getAttribute("aria-disabled")).toBeNull();
		button.focus();
		expect(document.activeElement).toBe(button);
		fireEvent.click(button);
		expect(onOpen).toHaveBeenCalledExactlyOnceWith("olaya-burgers");
		expect(onAction).not.toHaveBeenCalled();
	});

	it("is a native button in the tab order, so Enter and Space press it", async () => {
		render(draw(program("olaya-coffee"), { locale: "ar" }));
		const button = await screen.findByRole("button", { name: `${OPEN.ar}: مقاهي العليا` });
		expect(button.tagName).toBe("BUTTON");
		expect(button.getAttribute("type")).toBe("button");
		expect(button.tabIndex).toBe(0);
	});
});
