import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Button } from "../Button/Button.js";
import { AlertBanner } from "./AlertBanner.js";

afterEach(cleanup);

describe("AlertBanner", () => {
	it("renders status role for info, success, warning and alert role for danger", () => {
		const { rerender } = render(
			<AlertBanner
				tone="info"
				title="Scheduled carrier sync"
				description="Pisa will refresh Riyadh tracking numbers at 18:00."
			/>,
		);
		expect(screen.getByRole("status")).toHaveAttribute("data-tone", "info");

		rerender(<AlertBanner tone="success" title="VAT batch exported" />);
		expect(screen.getByRole("status")).toHaveAttribute("data-tone", "success");

		rerender(<AlertBanner tone="warning" title="Low stock on stoneware mugs" />);
		expect(screen.getByRole("status")).toHaveAttribute("data-tone", "warning");

		rerender(<AlertBanner tone="danger" title="Refund awaiting your approval" />);
		expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "danger");
	});

	it("renders optional action and dismisses when activated", () => {
		const onAction = vi.fn();
		const onDismiss = vi.fn();
		render(
			<AlertBanner
				tone="warning"
				title="Low stock on stoneware mugs"
				description="Giza reports 6 units remaining."
				action={
					<Button variant="soft" size="sm" onClick={onAction}>
						Restock
					</Button>
				}
				dismissible
				onDismiss={onDismiss}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Restock" }));
		expect(onAction).toHaveBeenCalledTimes(1);

		const dismiss = screen.getByRole("button", { name: "Dismiss" });
		fireEvent.click(dismiss);
		expect(onDismiss).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("uses Arabic dismiss label when locale is ar and supports controlled open", () => {
		const onDismiss = vi.fn();
		const { rerender } = render(
			<AlertBanner tone="info" title="مزامنة مجدولة" locale="ar" dismissible open onDismiss={onDismiss} />,
		);

		fireEvent.click(screen.getByRole("button", { name: "إغلاق" }));
		expect(onDismiss).toHaveBeenCalledTimes(1);
		expect(screen.getByRole("status")).toBeInTheDocument();

		rerender(
			<AlertBanner tone="info" title="مزامنة مجدولة" locale="ar" dismissible open={false} onDismiss={onDismiss} />,
		);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it.each(["en", "ar"] as const)("emits the approved action and dismiss contracts in %s", (locale) => {
		const fixture = readFileSync(resolve(import.meta.dirname, `AlertBanner.fixture.${locale}.txt`), "utf8");
		const onAction = vi.fn();
		render(<TensquadsRenderer stream={fixture} locale={locale} onAction={onAction} />);
		expect(screen.getByRole("status")).toHaveAttribute("data-tone", "warning");
		const label = locale === "en" ? "Restock" : "إعادة التخزين";
		fireEvent.click(screen.getByRole("button", { name: label }));
		expect(onAction).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				type: "AlertBannerAction",
				params: { label },
				formName: "AlertBanner",
				humanFriendlyMessage: label,
			}),
		);
		fireEvent.click(screen.getByRole("button", { name: locale === "en" ? "Dismiss" : "إغلاق" }));
		expect(onAction).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				type: "AlertBannerDismiss",
				formName: "AlertBanner",
			}),
		);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("preserves the enclosing form name for both actions", () => {
		const onAction = vi.fn();
		render(
			<TensquadsRenderer
				stream={
					'root = Form("Stock", [AlertBanner("warning", "Low stock", null, "Restock", true)], "Save", {type: "Save"})'
				}
				onAction={onAction}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Restock" }));
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(onAction).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				type: "AlertBannerAction",
				params: { label: "Restock" },
				formName: "Stock",
			}),
		);
		expect(onAction).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				type: "AlertBannerDismiss",
				formName: "Stock",
			}),
		);
	});

	it("keeps the default-hidden banner hidden", () => {
		render(<AlertBanner title="Hidden notice" defaultOpen={false} dismissible />);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});

	it("finishes one dismiss after the exit animation settles", async () => {
		let finish!: () => void;
		const finished = new Promise<void>((resolve) => {
			finish = resolve;
		});
		const onDismiss = vi.fn();
		render(<AlertBanner title="Animated notice" dismissible onDismiss={onDismiss} />);
		const banner = screen.getByRole("status");
		Object.defineProperty(banner, "getAnimations", { value: () => [{ finished }] });
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(banner).toHaveAttribute("data-closing");
		expect(onDismiss).not.toHaveBeenCalled();
		await act(async () => {
			finish();
			await finished;
		});
		expect(onDismiss).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});
});
