import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import type { ChatTurn } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";
import { useChat } from "../Chat/useChat.js";
import { ChatReply } from "../ChatReply/ChatReply.js";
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

	it("preserves the enclosing form name and current values for both actions", () => {
		const onAction = vi.fn();
		render(
			<TensquadsRenderer
				stream={
					'root = Form("Stock", [Input("Quantity", "", "6"), AlertBanner("warning", "Low stock", null, "Restock", true)], "Save", {type: "Save"})'
				}
				onAction={onAction}
			/>,
		);
		fireEvent.input(screen.getByRole("textbox", { name: "Quantity" }), { target: { value: "12" } });
		fireEvent.click(screen.getByRole("button", { name: "Restock" }));
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(onAction).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				type: "AlertBannerAction",
				params: { label: "Restock" },
				formName: "Stock",
				formState: { Stock: { Quantity: { value: "12", componentType: "Input" } } },
			}),
		);
		expect(onAction).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				type: "AlertBannerDismiss",
				formName: "Stock",
				formState: { Stock: { Quantity: { value: "12", componentType: "Input" } } },
			}),
		);
	});

	it.each(["en", "ar"] as const)("sends edited form values through chat dismissal in %s", async (locale) => {
		let allow = false;
		const requests: ChatTurn[][] = [];
		const transport = vi.fn(async function* (request: { turns: ChatTurn[] }) {
			requests.push(request.turns);
			yield "Saved";
		});
		const onAction = vi.fn(() => allow);
		const dismissLabel = locale === "ar" ? "إغلاق" : "Dismiss";
		function Example() {
			const chat = useChat({ endpoint: "/chat", locale, transport, onAction });
			return (
				<div dir={locale === "ar" ? "rtl" : "ltr"}>
					<ChatReply
						reply={
							'```openui\nroot = Form("Stock", [Input("Quantity", "", "6"), AlertBanner("warning", "Low stock", null, null, true)], "Save", {type: "Save"})\n```'
						}
						locale={locale}
						isStreaming={chat.busy}
						locked={(id) => chat.locked.has(id)}
						onAction={(event, id) => chat.act(event, id)}
					/>
				</div>
			);
		}
		render(<Example />);
		const input = screen.getByRole("textbox", { name: "Quantity" });
		fireEvent.input(input, { target: { value: "12" } });
		fireEvent.click(screen.getByRole("button", { name: dismissLabel }));
		await waitFor(() => expect(screen.getByRole("button", { name: dismissLabel })).toBeEnabled());
		expect(requests).toEqual([]);
		expect(screen.getByRole("status")).toBeInTheDocument();
		allow = true;
		fireEvent.input(input, { target: { value: "24" } });
		fireEvent.click(screen.getByRole("button", { name: dismissLabel }));
		await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
		expect(requests).toEqual([
			[
				{
					role: "action",
					action: {
						name: "AlertBannerDismiss",
						source: "Stock",
						summary: dismissLabel,
						values: { Stock: { Quantity: { value: "24", componentType: "Input" } } },
					},
				},
			],
		]);
		expect(input).toHaveValue("24");
		expect(input).toBeDisabled();
	});

	it("honours host acceptance, veto, and rejection for streamed AlertBannerDismiss", async () => {
		const stream = 'root = AlertBanner("warning", "Low stock", "6 units left", null, true)';

		// Sync veto (false) keeps the banner open and dismissible again; sync accept hides it.
		let allow = false;
		const syncAction = vi.fn(() => allow);
		render(<TensquadsRenderer stream={stream} onAction={syncAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(syncAction).toHaveBeenCalledTimes(1);
		expect(screen.getByRole("status")).toBeInTheDocument();

		allow = true;
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(syncAction).toHaveBeenCalledTimes(2);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
		cleanup();

		// Async veto (Promise<false>) and async rejection keep the banner open; async accept hides it.
		let resolveNext!: (value: boolean) => void;
		let rejectNext!: (reason?: unknown) => void;
		const asyncAction = vi
			.fn<() => Promise<boolean>>()
			.mockImplementationOnce(
				() =>
					new Promise<boolean>((resolve) => {
						resolveNext = resolve;
					}),
			)
			.mockImplementationOnce(
				() =>
					new Promise<boolean>((_, reject) => {
						rejectNext = reject;
					}),
			)
			.mockImplementationOnce(() => Promise.resolve(true));

		render(<TensquadsRenderer stream={stream} onAction={asyncAction} />);

		// First attempt: async veto (false); duplicate click while pending is ignored.
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(asyncAction).toHaveBeenCalledTimes(1);
		await act(async () => {
			resolveNext(false);
		});
		expect(screen.getByRole("status")).toBeInTheDocument();

		// Second attempt: async rejection keeps banner open and dismissible.
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(asyncAction).toHaveBeenCalledTimes(2);
		await act(async () => {
			rejectNext(new Error("Network failure"));
		});
		expect(screen.getByRole("status")).toBeInTheDocument();

		// Third attempt: async acceptance hides the banner.
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
		expect(asyncAction).toHaveBeenCalledTimes(3);
		await act(async () => {
			await Promise.resolve();
		});
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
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
