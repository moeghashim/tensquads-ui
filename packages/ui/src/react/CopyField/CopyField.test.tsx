import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { CopyField } from "./CopyField.js";
import "./CopyField.openui.js";

describe("CopyField", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("renders a read-only LTR input associated with its label and copies the value", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		const onCopy = vi.fn();

		const { getByLabelText, getByRole } = render(
			<CopyField
				label="Webhook URL"
				value="https://api.tensquads.com/v1/webhooks/orders"
				description="Copy into your server environment."
				onCopy={onCopy}
			/>,
		);

		const input = getByLabelText("Webhook URL") as HTMLInputElement;
		expect(input).toHaveAttribute("readonly");
		expect(input).toHaveAttribute("dir", "ltr");
		expect(input.value).toBe("https://api.tensquads.com/v1/webhooks/orders");

		const button = getByRole("button", { name: "Copy" });
		await act(async () => {
			fireEvent.click(button);
		});

		expect(writeText).toHaveBeenCalledWith("https://api.tensquads.com/v1/webhooks/orders");
		expect(onCopy).toHaveBeenCalledWith("https://api.tensquads.com/v1/webhooks/orders");
		expect(getByRole("status")).toHaveTextContent("Copied");
	});

	it("disables both input and copy button when disabled", () => {
		const { getByLabelText, getByRole } = render(<CopyField label="Signing secret" value="whsec_123" disabled />);
		expect(getByLabelText("Signing secret")).toBeDisabled();
		expect(getByRole("button", { name: "Copy" })).toBeDisabled();
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/CopyField/CopyField.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByLabelText, getByRole } = render(
			<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />,
		);
		expect(onError).toHaveBeenCalledWith([]);
		expect(getByLabelText(locale === "ar" ? "رابط الويبهوك" : "Webhook URL")).toHaveValue(
			"https://api.tensquads.com/v1/webhooks/orders",
		);
		expect(getByRole("button", { name: locale === "ar" ? "نسخ" : "Copy" })).toBeInTheDocument();
	});
});
