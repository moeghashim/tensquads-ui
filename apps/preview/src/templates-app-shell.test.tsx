// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { AppShell, appShellCopy } from "../../../templates/app-shell/AppShell";

afterEach(cleanup);

const mark = () => document.querySelector(".ts-sidebar-brand-icon")?.textContent;

test.each([
	["en", "N", "Acme Store", "A"],
	["ar", "م", "دكان القمر", "د"],
] as const)("the %s brand mark follows the brand unless the host gives one", (locale, sample, brand, letter) => {
	const copy = appShellCopy[locale];
	const { rerender } = render(<AppShell locale={locale} />);
	expect(mark()).toBe(sample);
	rerender(<AppShell locale={locale} copy={{ ...copy, brand }} />);
	expect(mark()).toBe(letter);
	rerender(<AppShell locale={locale} copy={{ ...copy, brand, brandMark: "Z" }} />);
	expect(mark()).toBe("Z");
});

test("the ask bar needs onAsk and stays off the chat page", () => {
	const onAsk = vi.fn();
	const field = () => screen.queryByRole("textbox", { name: "Ask Petra" });
	const { rerender } = render(<AppShell links={{ chat: "/chat" }} />);
	expect(field()).toBeNull();
	expect(screen.getByRole("link", { name: "Chat" })).toBeTruthy();
	rerender(<AppShell onAsk={onAsk} />);
	fireEvent.input(field()!, { target: { value: "  Any refunds?  " } });
	fireEvent.keyDown(field()!, { key: "Enter" });
	expect(onAsk).toHaveBeenCalledWith("Any refunds?");
	rerender(<AppShell onAsk={onAsk} current="chat" />);
	expect(field()).toBeNull();
});
