// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { CompetitorReportSchema, findUnsupportedFigures } from "../../../packages/ui/src/schemas/report";
import { CompetitorReportPage } from "../../../templates/competitor-report/CompetitorReportPage";
import { sampleReport } from "../../../templates/competitor-report/data";

vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
vi.stubGlobal(
	"ResizeObserver",
	class {
		observe() {}
		disconnect() {}
	},
);
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
afterEach(cleanup);

test.each(["en", "ar"] as const)("the %s sample passes the schema and states only figures of its facts", (locale) => {
	const report = sampleReport(locale);
	expect(CompetitorReportSchema.safeParse(report).error?.issues).toBeUndefined();
	expect(findUnsupportedFigures(report)).toEqual([]);
});

test.each([
	[
		"en",
		"Nearby pharmacies",
		"How do I compare with the places near me?",
		"Machu finished the study of the places near you.",
	],
	[
		"ar",
		"الصيدليات القريبة",
		"كيف يبدو أدائي مقارنةً بالمنافسين القريبين مني؟",
		"أنهى ماتشو دراسة المنافسين القريبين منك.",
	],
] as const)("opens a custom %s study without assuming a business category", (locale, title, question, answer) => {
	const report = {
		id: "pharmacies",
		checkedAt: "2026-12-28",
		title,
		summary: title,
		places: [],
		sources: [],
		actions: [],
		findings: [],
		gaps: [],
	};
	render(<CompetitorReportPage locale={locale} report={report} />);
	const log = screen.getByRole("log");
	expect(log.textContent).toContain(question);
	expect(log.textContent).toContain(answer);
	expect(log.textContent).toContain(title);
});

test("the card opens the report, and back and a question return to the chat", () => {
	render(<CompetitorReportPage />);
	expect(screen.queryByRole("button", { name: "New chat" })).toBeNull();
	expect(screen.queryByRole("region", { name: "All places" })).toBeNull();
	fireEvent.click(screen.getByRole("button", { name: "Open full report: Burger places near you" }));
	expect(screen.getByRole("heading", { level: 1, name: "Burger places near you" })).toBeTruthy();
	expect(screen.getByRole("region", { name: "All places" })).toBeTruthy();

	fireEvent.click(screen.getByRole("button", { name: "Back to chat" }));
	expect(document.activeElement).toBe(
		screen.getByRole("button", { name: "Open full report: Burger places near you" }),
	);

	fireEvent.click(screen.getByRole("button", { name: "Open full report: Burger places near you" }));
	const field = screen.getByRole("textbox", { name: "Ask Petra about this report" });
	fireEvent.input(field, { target: { value: "Who is open late?" } });
	fireEvent.keyDown(field, { key: "Enter" });
	const log = screen.getByRole("log");
	expect(within(log).getByText("Who is open late?")).toBeTruthy();
	expect(document.activeElement?.tagName).toBe("TEXTAREA");
});

test("an applied action stays applied after a visit to the chat", () => {
	render(<CompetitorReportPage />);
	fireEvent.click(screen.getByRole("button", { name: "Open full report: Burger places near you" }));
	const before = screen.getByRole("region", { name: "What to do" });
	fireEvent.click(within(before).getByRole("button", { name: "Plan it with Petra" }));
	fireEvent.click(screen.getByRole("button", { name: "Back to chat" }));
	fireEvent.click(screen.getByRole("button", { name: "Open full report: Burger places near you" }));
	const after = screen.getByRole("region", { name: "What to do" });
	expect(within(after).getByRole("button", { name: "Plan it with Petra" }).getAttribute("aria-pressed")).toBe("true");
});
