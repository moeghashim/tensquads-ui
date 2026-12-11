import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ComboboxOpenUI } from "../react/Combobox/Combobox.openui.js";
import { RadioOpenUI } from "../react/Radio/Radio.openui.js";
import { RatingOpenUI } from "../react/Rating/Rating.openui.js";
import { SelectOpenUI } from "../react/Select/Select.openui.js";
import { SliderOpenUI } from "../react/Slider/Slider.openui.js";
import { arabicListAnnouncement } from "./list-announcement.js";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });
const popoverStyle = document.createElement("style");
beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
});
afterAll(() => popoverStyle.remove());
afterEach(cleanup);

const invalid = [
	...[RadioOpenUI, SelectOpenUI, ComboboxOpenUI].flatMap((definition) => [
		{
			definition,
			args: '["Courier", "Pickup"], "Express"',
			props: { options: ["Courier", "Pickup"], value: "Express" },
		},
		{ definition, args: '["Courier", "Courier"]', props: { options: ["Courier", "Courier"] } },
	]),
	...[
		{ value: 11, min: 0, max: 10, step: 1 },
		{ value: -1, min: 0, max: 10, step: 1 },
		{ value: 5, min: 10, max: 0, step: 1 },
		{ value: 5, min: 0, max: 10, step: 2 },
		{ value: 5, min: 0, max: 10, step: 0 },
	].map((props) => ({
		definition: SliderOpenUI,
		props,
		args: `${props.value}, ${props.min}, ${props.max}, ${props.step}`,
	})),
	{ definition: RatingOpenUI, args: "4, 3", props: { value: 4, max: 3 } },
	{ definition: RatingOpenUI, args: "2.5, 5", props: { value: 2.5, max: 5 } },
];

describe("OpenUI choice constraints", () => {
	it.each(invalid)("rejects $definition.name invalid defaults: $args", ({ definition, args, props }) => {
		expect(definition.props.safeParse({ label: "Choice", ...props }).success).toBe(false);
		const onAction = vi.fn();
		render(
			<TensquadsRenderer
				stream={`root = Form("Test", [${definition.name}("Choice", ${args})], "Save", {type: "Save"})`}
				onAction={onAction}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		expect(onAction).toHaveBeenCalledOnce();
		expect(onAction.mock.calls[0]?.[0].formState?.Test?.Choice).toBeUndefined();
	});

	it.each(["en", "ar"] as const)("submits valid defaults and edited choices in %s", (locale) => {
		const onAction = vi.fn();
		const stream =
			'root = Form("Test", [Radio("Channel", ["Courier", "Pickup"]), Select("Owner", ["Petra", "Pisa"], "Pisa"), Combobox("City", ["Riyadh", "Jeddah"], "Jeddah"), Slider("Amount", 0.3, 0.1, 1, 0.1), Slider("Default"), Rating("Score", 3, 3), Rating("Average", 2.5, 3, true), Select("Empty select", ["Petra"]), Combobox("Empty combo", ["Riyadh"])], "Save", {type: "Save"})';
		const view = render(<TensquadsRenderer stream={stream} locale={locale} onAction={onAction} />);
		expect(screen.getByRole("radio", { name: "Courier" })).toHaveAttribute("aria-checked", "true");
		expect(screen.getByRole("slider", { name: "Amount" })).toHaveValue("0.3");
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		expect(onAction.mock.calls[0]?.[0].formState.Test).toEqual({
			Channel: { value: "Courier", componentType: "Radio" },
			Owner: { value: "Pisa", componentType: "Select" },
			City: { value: "Jeddah", componentType: "Combobox" },
			Amount: { value: "0.3", componentType: "Slider" },
			Default: { value: "50", componentType: "Slider" },
			Score: { value: "3", componentType: "Rating" },
			Average: { value: "2.5", componentType: "Rating" },
			"Empty select": { value: "", componentType: "Select" },
			"Empty combo": { value: "", componentType: "Combobox" },
		});
		fireEvent.click(screen.getByRole("radio", { name: "Pickup" }));
		view.rerender(<TensquadsRenderer stream={stream} locale={locale} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		expect(onAction.mock.calls[1]?.[0].formState.Test.Channel.value).toBe("Pickup");
	});

	it("accepts non-divisible slider bounds and empty ratings", () => {
		expect(SliderOpenUI.props.safeParse({ label: "Range", value: 9, min: 1, max: 10, step: 2 }).success).toBe(true);
		for (const value of [undefined, null, 0]) {
			expect(RatingOpenUI.props.safeParse({ label: "Score", value }).success).toBe(true);
		}
	});
});

describe("localized search announcements", () => {
	it.each(["Combobox", "Autocomplete"])(
		"announces no results and counts for streamed %s in both locales",
		async (name) => {
			vi.useFakeTimers();
			try {
				for (const locale of ["en", "ar"] as const) {
					const view = render(
						<TensquadsRenderer
							locale={locale}
							stream={`root = ${name}("Search", ["Alpha", "Alpine", "Beta"])`}
						/>,
					);
					const input = screen.getByRole("combobox", { name: "Search" });
					act(() => input.focus());
					fireEvent.change(input, { target: { value: "zzzz" } });
					await act(async () => {
						await vi.advanceTimersByTimeAsync(1000);
					});
					if (name === "Combobox") {
						// ComboboxEmpty is its own live status region; core beta.25 avoids duplicating it in the shared announcer.
						const emptyStatus = document.querySelector<HTMLElement>('[data-slot="combobox-empty"]');
						expect(emptyStatus).toHaveAttribute("role", "status");
						expect(emptyStatus).toHaveAttribute("aria-live", "polite");
						expect(emptyStatus).toHaveTextContent(locale === "ar" ? "لا توجد نتائج مطابقة." : "No matches.");
					} else {
						expect(document.querySelector("[data-ui-sdk-announcer]")).toHaveTextContent(
							locale === "ar" ? "لا توجد نتائج." : "No results",
						);
					}
					fireEvent.change(input, { target: { value: "Al" } });
					await act(async () => {
						await vi.advanceTimersByTimeAsync(1000);
					});
					expect(document.querySelector("[data-ui-sdk-announcer]")).toHaveTextContent(
						locale === "ar" ? "عدد النتائج: ٢" : "2 results",
					);
					view.unmount();
				}
			} finally {
				vi.useRealTimers();
			}
		},
	);

	it("localizes loading and removal messages", () => {
		expect(arabicListAnnouncement({ type: "results", count: 0, query: "", loading: true })).toBe("جارٍ التحميل.");
		expect(arabicListAnnouncement({ type: "removed", label: "الرياض" })).toBe("تمت إزالة الرياض");
	});
});
