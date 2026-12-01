import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { CopyButton } from "./CopyButton.js";
import "./CopyButton.openui.js";

describe("CopyButton", () => {
	afterEach(() => {
		cleanup();
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("copies value, swaps to copied state, and resets after timeout", async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		const onCopy = vi.fn();

		const { getByRole } = render(<CopyButton value="whsec_test" onCopy={onCopy} timeoutMs={1000} />);
		const button = getByRole("button", { name: "Copy" });

		await act(async () => {
			fireEvent.click(button);
		});

		expect(writeText).toHaveBeenCalledWith("whsec_test");
		expect(onCopy).toHaveBeenCalledWith("whsec_test");
		expect(button).toHaveAttribute("data-copied", "");
		expect(button).toHaveTextContent("Copied");
		expect(getByRole("status")).toHaveTextContent("Copied");

		act(() => {
			vi.advanceTimersByTime(1000);
		});
		expect(button).not.toHaveAttribute("data-copied");
		expect(button).toHaveTextContent("Copy");
	});

	it("shows error state and announces failure politely when clipboard rejects", async () => {
		const error = new Error("Denied");
		const writeText = vi.fn().mockRejectedValue(error);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		const onCopyError = vi.fn();

		const { getByRole } = render(<CopyButton value="secret" locale="ar" onCopyError={onCopyError} />);
		const button = getByRole("button", { name: "نسخ" });

		await act(async () => {
			fireEvent.click(button);
		});

		expect(onCopyError).toHaveBeenCalledWith(error);
		expect(button).toHaveAttribute("data-copy-error", "");
		expect(button).toHaveTextContent("تعذر النسخ");
		expect(getByRole("status")).toHaveTextContent("تعذر النسخ");
	});

	it("supports iconOnly with accessible label updates", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

		const { getByRole } = render(<CopyButton value="token-1" iconOnly />);
		const button = getByRole("button", { name: "Copy" });
		expect(button).toHaveTextContent("");

		await act(async () => {
			fireEvent.click(button);
		});
		expect(button).toHaveAccessibleName("Copied");
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/CopyButton/CopyButton.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByRole } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		expect(getByRole("button", { name: locale === "ar" ? "نسخ" : "Copy" })).toBeInTheDocument();
	});
});
