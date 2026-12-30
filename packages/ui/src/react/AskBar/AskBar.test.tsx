import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AskBar } from "./AskBar.js";

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe("AskBar", () => {
	it("sends the trimmed question with Enter and with Send, and clears", () => {
		const onSend = vi.fn();
		const { getByRole } = render(<AskBar onSend={onSend} />);
		const field = getByRole("textbox", { name: "Ask Petra" });
		expect(field).toHaveAttribute("placeholder", "Ask Petra");
		fireEvent.input(field, { target: { value: "  Who is open late?  " } });
		fireEvent.keyDown(field, { key: "Enter" });
		expect(onSend).toHaveBeenLastCalledWith("Who is open late?");
		expect(field).toHaveValue("");
		fireEvent.input(field, { target: { value: "Again" } });
		fireEvent.click(getByRole("button", { name: "Send" }));
		expect(onSend).toHaveBeenLastCalledWith("Again");
	});

	it("does not send empty text or a new line", () => {
		const onSend = vi.fn();
		const { getByRole } = render(<AskBar onSend={onSend} />);
		const field = getByRole("textbox");
		expect(getByRole("button", { name: "Send" })).toBeDisabled();
		fireEvent.input(field, { target: { value: "   " } });
		fireEvent.keyDown(field, { key: "Enter" });
		fireEvent.input(field, { target: { value: "One" } });
		fireEvent.keyDown(field, { key: "Enter", shiftKey: true });
		expect(onSend).not.toHaveBeenCalled();
	});

	it("does not send while busy", () => {
		const onSend = vi.fn();
		const { getByRole } = render(<AskBar defaultValue="Wait" busy onSend={onSend} />);
		fireEvent.keyDown(getByRole("textbox"), { key: "Enter" });
		expect(onSend).not.toHaveBeenCalled();
		expect(getByRole("textbox")).toHaveValue("Wait");
		expect(getByRole("button", { name: "Stop" })).toBeDisabled();
	});

	it("disables the field and Send", () => {
		const onSend = vi.fn();
		const { getByRole } = render(<AskBar defaultValue="Text" disabled onSend={onSend} />);
		expect(getByRole("textbox")).toBeDisabled();
		expect(getByRole("button", { name: "Send" })).toBeDisabled();
		fireEvent.submit(getByRole("textbox").closest("form") as HTMLFormElement);
		expect(onSend).not.toHaveBeenCalled();
	});

	it("leaves a controlled value to the host", () => {
		const onSend = vi.fn();
		const onValueChange = vi.fn();
		const { getByRole } = render(<AskBar value="Held" onSend={onSend} onValueChange={onValueChange} />);
		fireEvent.keyDown(getByRole("textbox"), { key: "Enter" });
		expect(onSend).toHaveBeenCalledExactlyOnceWith("Held");
		expect(onValueChange).toHaveBeenCalledExactlyOnceWith("");
		expect(getByRole("textbox")).toHaveValue("Held");
	});

	it("names the squadmate in Arabic and takes its own placeholder and label", () => {
		const { getByRole, rerender } = render(<AskBar locale="ar" onSend={() => {}} />);
		expect(getByRole("textbox", { name: "اسأل بترا" })).toHaveAttribute("placeholder", "اسأل بترا");
		rerender(<AskBar squadmate="machu" onSend={() => {}} />);
		expect(getByRole("textbox", { name: "Ask Machu" })).toHaveAttribute("placeholder", "Ask Machu");
		rerender(<AskBar label="Question about the report" placeholder="Ask about this" onSend={() => {}} />);
		expect(getByRole("textbox", { name: "Question about the report" })).toHaveAttribute(
			"placeholder",
			"Ask about this",
		);
	});

	it("forwards the root props and ref, and hides the face", () => {
		const ref = createRef<HTMLDivElement>();
		const { container, queryByRole } = render(
			<AskBar ref={ref} id="ask" className="mine" data-testid="bar" onSend={() => {}} />,
		);
		expect(ref.current).toHaveAttribute("id", "ask");
		expect(ref.current).toHaveClass("ts-ask-bar", "mine");
		expect(ref.current).toHaveAttribute("data-testid", "bar");
		expect(queryByRole("img")).toBeNull();
		expect(container.querySelector(".ts-ask-bar-space")).toHaveAttribute("aria-hidden", "true");
	});

	it("takes no room of its own when it does not float", () => {
		const { container } = render(<AskBar floating={false} onSend={() => {}} />);
		expect(container.querySelector(".ts-ask-bar-space")).toBeNull();
		expect(container.querySelector(".ts-ask-bar")).not.toHaveAttribute("data-floating");
	});

	it("gives the server HTML one row", () => {
		const html = renderToString(<AskBar onSend={() => {}} />);
		expect(html).toMatch(/<textarea[^>]* rows="1"/);
		expect(html).toContain("ts-ask-bar-space");
	});

	it("keeps the spacer at the height of the bar", () => {
		let resize = () => {};
		const disconnect = vi.fn();
		vi.stubGlobal(
			"ResizeObserver",
			class {
				constructor(callback: () => void) {
					resize = callback;
				}
				observe() {}
				disconnect = disconnect;
			},
		);
		const { container, unmount } = render(<AskBar onSend={() => {}} />);
		const bar = container.querySelector(".ts-ask-bar") as HTMLElement;
		Object.defineProperty(bar, "offsetHeight", { value: 98, configurable: true });
		act(() => resize());
		const space = container.querySelector(".ts-ask-bar-space") as HTMLElement;
		expect(space.style.getPropertyValue("--ts-ask-bar-size")).toBe("98px");
		unmount();
		expect(disconnect).toHaveBeenCalled();
	});

	it("scrolls a keyboard-focused control out from under the bar, and no other", () => {
		const { getByRole, container } = render(
			<>
				<button type="button">Behind</button>
				<button type="button">Above</button>
				<button type="button">Below</button>
				<button type="button">Clicked</button>
				<AskBar onSend={() => {}} />
			</>,
		);
		const rect = (top: number, bottom: number) => () => ({ top, bottom, left: 0, right: 100 }) as DOMRect;
		(container.querySelector(".ts-ask-bar") as HTMLElement).getBoundingClientRect = rect(600, 660);
		const behind = getByRole("button", { name: "Behind" });
		const clicked = getByRole("button", { name: "Clicked" });
		// jsdom cannot tell keyboard focus from pointer focus.
		vi.spyOn(behind, "matches").mockReturnValue(true);
		vi.spyOn(clicked, "matches").mockReturnValue(false);
		clicked.getBoundingClientRect = rect(610, 640);
		clicked.scrollIntoView = vi.fn();
		behind.getBoundingClientRect = rect(610, 640);
		behind.scrollIntoView = vi.fn();
		behind.focus();
		for (const [name, top] of Object.entries({ Above: 100, Below: 700 })) {
			const outside = getByRole("button", { name });
			vi.spyOn(outside, "matches").mockReturnValue(true);
			outside.getBoundingClientRect = rect(top, top + 30);
			outside.scrollIntoView = vi.fn();
			outside.style.scrollMarginBlockEnd = "8px";
			outside.focus();
			expect(outside.scrollIntoView).not.toHaveBeenCalled();
			expect(outside.style.scrollMarginBlockEnd).toBe("8px");
		}
		clicked.focus();
		expect(clicked.scrollIntoView).not.toHaveBeenCalled();
		expect(behind.scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: "nearest", inline: "nearest" });
		expect(behind.style.scrollMarginBlockEnd).toBe("");
	});
});
