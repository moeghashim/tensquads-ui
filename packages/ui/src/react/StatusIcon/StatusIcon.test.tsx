import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { StatusIcon, statusIconLabel, WORKFLOW_STATUSES } from "./StatusIcon.js";

afterEach(cleanup);

describe("StatusIcon", () => {
	it("renders all eight workflow statuses with localized screen-reader labels", () => {
		for (const status of WORKFLOW_STATUSES) {
			const { container, unmount } = render(<StatusIcon status={status} locale="en" />);
			const root = container.querySelector('[data-slot="status-icon"]');
			expect(root).toHaveAttribute("data-status", status);
			expect(root).toHaveTextContent(statusIconLabel(status, "en"));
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
