import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToaster, ToastRegion, toast } from "./Toast.js";

afterEach(cleanup);

beforeEach(() => {
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Element.prototype.checkVisibility = () => true;
});

describe("Toast", () => {
	it.each(["ltr", "rtl"])("swipes only the selected notice toward inline end in %s", async (direction) => {
		const toaster = createToaster({ duration: Number.POSITIVE_INFINITY });
		render(<ToastRegion toaster={toaster} />);
		act(() => {
			toaster("Earlier");
			toaster("Newest");
		});
		const item = (await screen.findByText("Newest")).closest("li")!;
		item.setAttribute("data-ts-motion-reduced", "");
		item.style.direction = direction;
		Object.defineProperty(item, "offsetWidth", { value: 200 });
		Object.assign(item, {
			setPointerCapture: vi.fn(),
			hasPointerCapture: () => true,
			releasePointerCapture: vi.fn(),
		});
		function pointer(type: string, clientX: number) {
			fireEvent(
				item,
				new PointerEvent(type, {
					pointerId: 7,
					button: 0,
					isPrimary: true,
					bubbles: true,
					cancelable: true,
					clientX,
				}),
			);
		}
		const end = direction === "ltr" ? 100 : -100;
		pointer("pointerdown", 0);
		pointer("pointermove", end);
		pointer("pointerup", end);
		expect(toaster.toasts().map((notice) => notice.title)).toEqual(["Earlier"]);
	});
	it.each(["global", "isolated"] as const)("runs the cancel callback and closes a %s notice", async (queue) => {
		const onCancel = vi.fn();
		const toaster = queue === "global" ? toast : createToaster();
		const { container } = render(<ToastRegion toaster={queue === "global" ? undefined : toaster} />);
		act(() => {
			toaster("Message archived", {
				duration: Number.POSITIVE_INFINITY,
				cancel: { label: "Keep archived", onCancel },
			});
		});
		fireEvent.click(await screen.findByRole("button", { name: "Keep archived" }));
		expect(onCancel).toHaveBeenCalledOnce();
		expect(within(container).queryByText("Message archived")).not.toBeInTheDocument();
	});

	it("keeps cancellation separate from the primary action and generic dismissal", async () => {
		const onCancel = vi.fn();
		const onAction = vi.fn();
		const toaster = createToaster({ duration: Number.POSITIVE_INFINITY });
		const { container } = render(<ToastRegion toaster={toaster} />);
		act(() => {
			toaster("Message archived", {
				action: { label: "Undo", onAction },
				cancel: { label: "Keep archived", onCancel },
			});
		});
		expect(await screen.findByRole("button", { name: "Keep archived" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Dismiss notice" }));
		expect(onCancel).not.toHaveBeenCalled();
		expect(onAction).not.toHaveBeenCalled();
		expect(within(container).queryByText("Message archived")).not.toBeInTheDocument();
	});

	it("shows cancellation when generic dismissal is disabled", async () => {
		const onCancel = vi.fn();
		const toaster = createToaster({ duration: Number.POSITIVE_INFINITY });
		const { container } = render(<ToastRegion toaster={toaster} />);
		act(() => {
			toaster("Message archived", {
				dismissible: false,
				cancel: { label: "Keep archived", onCancel },
			});
		});
		const cancel = await screen.findByRole("button", { name: "Keep archived" });
		expect(screen.queryByRole("button", { name: "Dismiss notice" })).not.toBeInTheDocument();
		fireEvent.click(cancel);
		expect(onCancel).toHaveBeenCalledOnce();
		expect(within(container).queryByText("Message archived")).not.toBeInTheDocument();
	});

	it("shows a notice with title, description, action, and close button", async () => {
		const onUndo = vi.fn();
		const toaster = createToaster({ duration: Number.POSITIVE_INFINITY });

		render(<ToastRegion toaster={toaster} locale="en" />);

		act(() => {
			toaster.success("Dispatch confirmation shipped", {
				description: "Sent to customer for order #1044.",
				action: { label: "Undo", onAction: onUndo },
			});
		});

		expect(await screen.findByText("Dispatch confirmation shipped")).toBeInTheDocument();
		expect(screen.getByText("Sent to customer for order #1044.")).toBeInTheDocument();
		const undo = screen.getByRole("button", { name: "Undo" });
		fireEvent.click(undo);
		expect(onUndo).toHaveBeenCalledOnce();

		act(() => {
			toaster.dismiss();
		});
	});

	it("localizes region and close button labels in Arabic and dismisses on close", async () => {
		const toaster = createToaster({ duration: Number.POSITIVE_INFINITY });

		render(<ToastRegion toaster={toaster} locale="ar" />);

		act(() => {
			toaster.error("فشلت مزامنة المخزون", {
				description: "انتهت مهلة الاتصال.",
			});
		});

		expect(await screen.findByRole("region", { name: "الإشعارات" })).toBeInTheDocument();
		expect(screen.getByText("فشلت مزامنة المخزون")).toBeInTheDocument();
		const close = screen.getByRole("button", { name: "إغلاق الإشعار" });
		fireEvent.click(close);
		expect(screen.queryByText("فشلت مزامنة المخزون")).not.toBeInTheDocument();
	});
});
