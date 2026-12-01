import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { StatusIcon, WORKFLOW_STATUSES } from "./StatusIcon.js";

afterEach(cleanup);

describe("StatusIcon", () => {
	it.each(["en", "ar"] as const)("renders the eight approved status labels in %s", (locale) => {
		const statuses = [
			["backlog", "Backlog", "في الانتظار"],
			["todo", "To do", "مطلوب"],
			["in-progress", "In progress", "قيد التنفيذ"],
			["in-review", "In review", "قيد المراجعة"],
			["ready", "Ready", "جاهز"],
			["done", "Done", "مكتمل"],
			["canceled", "Canceled", "ملغى"],
			["blocked", "Blocked", "متوقف"],
		] as const;
		expect(WORKFLOW_STATUSES).toEqual(statuses.map(([status]) => status));
		for (const [status, en, ar] of statuses) {
			const { container, unmount } = render(<StatusIcon status={status} locale={locale} />);
			const root = container.querySelector('[data-slot="status-icon"]');
			expect(root).toHaveAttribute("data-status", status);
			expect(root).toHaveTextContent(locale === "ar" ? ar : en);
			const svg = container.querySelector("svg");
			expect(svg).toHaveAttribute("aria-hidden", "true");
			expect(svg).not.toHaveAttribute("data-ts-swap");
			unmount();
		}
	});

	it("marks swap animation on status change and supports visible labels in Arabic", () => {
		const { container, rerender } = render(<StatusIcon status="todo" locale="ar" showLabel />);
		expect(container.querySelector(".ts-status-icon__label")).toHaveTextContent("مطلوب");
		expect(container.querySelector("svg")).not.toHaveAttribute("data-ts-swap");

		rerender(<StatusIcon status="done" locale="ar" showLabel />);
		expect(container.querySelector(".ts-status-icon__label")).toHaveTextContent("مكتمل");
		expect(container.querySelector("svg")).toHaveAttribute("data-ts-swap", "");
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/StatusIcon/StatusIcon.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { container } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		const root = container.querySelector('[data-slot="status-icon"]');
		expect(root).toHaveAttribute("data-status", "in-progress");
		expect(root).toHaveTextContent(locale === "ar" ? "قيد التنفيذ" : "In progress");
	});
});
