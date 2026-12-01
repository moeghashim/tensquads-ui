import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Suggestions } from "./Suggestions.js";

afterEach(cleanup);

describe("Suggestions", () => {
	it("renders suggestion pills and emits the selected prompt", () => {
		const onSelect = vi.fn();
		const { getByRole } = render(
			<Suggestions
				items={[
					"Draft the carrier claim",
					{ id: "orders", label: "List affected orders", prompt: "Show every delayed order from Riyadh" },
				]}
				onSelect={onSelect}
			/>,
		);
		expect(getByRole("group", { name: "Suggestions" })).toBeInTheDocument();

		fireEvent.click(getByRole("button", { name: "Draft the carrier claim" }));
		expect(onSelect).toHaveBeenCalledWith("Draft the carrier claim", {
			label: "Draft the carrier claim",
			prompt: "Draft the carrier claim",
		});

		fireEvent.click(getByRole("button", { name: "List affected orders" }));
		expect(onSelect).toHaveBeenCalledWith("Show every delayed order from Riyadh", {
			id: "orders",
			label: "List affected orders",
			prompt: "Show every delayed order from Riyadh",
		});
	});

	it("disables pills when disabled is true", () => {
		const onSelect = vi.fn();
		const { getByRole } = render(<Suggestions items={["Check stock"]} disabled locale="ar" onSelect={onSelect} />);
		expect(getByRole("group", { name: "اقتراحات" })).toBeInTheDocument();
		const button = getByRole("button", { name: "Check stock" });
		expect(button).toBeDisabled();
		fireEvent.click(button);
		expect(onSelect).not.toHaveBeenCalled();
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture and emits D23 action in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/Suggestions/Suggestions.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const onAction = vi.fn();
		const { getByRole } = render(
			<TensquadsRenderer stream={fixture} locale={locale} onError={onError} onAction={onAction} />,
		);
		expect(onError).toHaveBeenCalledWith([]);
		const firstLabel = locale === "ar" ? "إعداد مطالبة الشحن" : "Draft the carrier claim";
		fireEvent.click(getByRole("button", { name: firstLabel }));
		expect(onAction).toHaveBeenCalledWith(
			expect.objectContaining({
				type: "suggestion",
				humanFriendlyMessage: firstLabel,
				formName: "Suggestions",
			}),
		);
	});
});
