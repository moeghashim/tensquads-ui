import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Citation, CitationList } from "./Citation.js";

Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

afterEach(cleanup);

describe("Citation", () => {
	it("opens and closes its popover with source details and safe link", () => {
		const { getByRole, queryByRole } = render(
			<Citation
				index={2}
				title="Order #1043 return note"
				domain="orders/1043 · Kyoto"
				excerpt="Two cracked stoneware mugs."
				href="https://example.com/orders/1043"
			/>,
		);
		const trigger = getByRole("button", { name: "Source 2" });
		expect(trigger).toHaveTextContent("2");
		expect(queryByRole("dialog")).toBeNull();

		fireEvent.click(trigger);
		const dialog = getByRole("dialog", { hidden: true });
		expect(dialog).toBeInTheDocument();
		expect(getByRole("heading", { name: "Order #1043 return note", hidden: true })).toHaveAttribute(
			"id",
			dialog.getAttribute("aria-labelledby"),
		);
		expect(dialog).toHaveTextContent("orders/1043 · Kyoto");
		expect(dialog).toHaveTextContent("Two cracked stoneware mugs.");
		const link = getByRole("link", { name: "Open record", hidden: true });
		expect(link).toHaveAttribute("href", "https://example.com/orders/1043");
		expect(link).toHaveAttribute("target", "_blank");
		expect(link).toHaveAttribute("rel", "noreferrer");

		fireEvent.keyDown(dialog, { key: "Escape" });
		expect(queryByRole("dialog", { hidden: true })).toBeNull();
	});

	it("formats Arabic-Indic digits and ignores unsafe URLs", () => {
		const { getByRole, queryByRole } = render(
			<Citation
				index={3}
				title="قاعدة الاسترداد"
				domain="rules/refund-cap"
				href={["javascript", "alert(1)"].join(":")}
				locale="ar"
				defaultOpen
			/>,
		);
		expect(getByRole("button", { name: "المصدر ٣" })).toHaveTextContent("٣");
		const dialog = getByRole("dialog", { hidden: true });
		expect(dialog).toBeInTheDocument();
		expect(getByRole("heading", { name: "قاعدة الاسترداد", hidden: true })).toHaveAttribute(
			"id",
			dialog.getAttribute("aria-labelledby"),
		);
		expect(queryByRole("link", { hidden: true })).toBeNull();
	});

	it("renders CitationList links and selectable chips", () => {
		const onSelect = vi.fn();
		const { getByRole } = render(
			<CitationList
				sources={[
					{ index: 1, title: "Warehouse SLA log", domain: "giza/sla-nov-24" },
					{ index: 2, title: "Order #1043 return", domain: "orders/1043" },
				]}
				activeIndex={2}
				onSelect={onSelect}
			/>,
		);
		const second = getByRole("button", { name: /Order #1043 return/ });
		expect(second).toHaveAttribute("data-active", "");
		fireEvent.click(second);
		expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ index: 2, title: "Order #1043 return" }));
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/Citation/Citation.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByRole } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		expect(getByRole("button", { name: locale === "ar" ? "المصدر ١" : "Source 1" })).toBeInTheDocument();
	});
});
