import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Chat } from "../Chat/Chat.js";
import { ChatLauncher } from "./ChatLauncher.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("ChatLauncher", () => {
	it.each([false, true])("hands the visible rect to the replacement dock surface (reduced %s)", (reduced) => {
		const animate = vi.fn(() => ({ finished: Promise.resolve(), cancel: vi.fn() }));
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			const launcher = this.classList.contains("ts-chat-launcher");
			return new DOMRect(launcher ? 300 : 100, 100, launcher ? 100 : 300, 60);
		});
		const attach = (node: HTMLElement | null) => {
			if (node) Object.assign(node, { animate });
		};
		const dock = (open: boolean) => (
			<div data-ts-motion-reduced={reduced ? "" : undefined}>
				{open ? <Chat ref={attach} aria-label="Assistant" /> : <ChatLauncher ref={attach} />}
			</div>
		);
		const { rerender } = render(dock(false));
		screen.getByRole("button").focus();
		rerender(dock(true));
		expect(screen.getByRole("region")).toHaveFocus();
		expect(animate).toHaveBeenCalledTimes(1);
		expect(animate).toHaveBeenCalledWith(
			reduced
				? [{ opacity: 0 }, { opacity: 1 }]
				: [expect.objectContaining({ transform: expect.stringContaining("translate(200px") }), expect.anything()],
			expect.anything(),
		);
		rerender(dock(false));
		expect(screen.getByRole("button")).toHaveFocus();
		expect(animate).toHaveBeenCalledTimes(2);
	});
	it("names the waiting count and calls the host action", () => {
		const onClick = vi.fn();
		render(<ChatLauncher waiting={4} onClick={onClick} />);
		fireEvent.click(screen.getByRole("button", { name: "Ask Petra, 4 waiting" }));
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("localizes its default accessible name", () => {
		render(<ChatLauncher locale="ar" />);
		expect(screen.getByRole("button", { name: "اسأل بيترا" })).toBeInTheDocument();
	});

	it("shows its count badge only for a positive count", () => {
		const { rerender } = render(<ChatLauncher waiting={0} />);
		expect(document.querySelector(".ts-chat-launcher__count")).toBeNull();
		rerender(<ChatLauncher waiting={2} />);
		expect(document.querySelector(".ts-chat-launcher__count")).toHaveTextContent("2");
	});
});
