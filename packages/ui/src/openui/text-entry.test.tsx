import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NumberInputOpenUI } from "../react/NumberInput/NumberInput.openui.js";
import { TimeInputOpenUI } from "../react/TimeInput/TimeInput.openui.js";
import { getRegisteredComponents } from "./registry.js";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

afterEach(cleanup);

describe("OpenUI text entry controls", () => {
	it("rejects invalid NumberInput and TimeInput defaults", () => {
		expect(NumberInputOpenUI.props.safeParse({ label: "Cap", value: 10, min: 50, max: 5000 }).success).toBe(false);
		expect(NumberInputOpenUI.props.safeParse({ label: "Cap", min: 500, max: 50 }).success).toBe(false);
		expect(TimeInputOpenUI.props.safeParse({ label: "Cutoff", value: "25pm" }).success).toBe(false);
	});

	it("excludes credential controls from the streamable library", () => {
		const names = getRegisteredComponents().map(({ name }) => name);
		expect(names).not.toContain("PasswordInput");
		expect(names).not.toContain("OtpInput");
	});

	it.each(["value", "min", "max"])("validates clock ranges for %s", (field) => {
		for (const time of ["99:99", "24:00", "12:60", "12:30:60", "23:59:99"]) {
			expect(TimeInputOpenUI.props.safeParse({ label: "Cutoff", [field]: time }).success).toBe(false);
		}
		for (const time of ["00:00", "23:59", "00:00:00", "23:59:59"]) {
			expect(TimeInputOpenUI.props.safeParse({ label: "Cutoff", [field]: time }).success).toBe(true);
		}
	});

	it.each(["en", "ar"] as const)("keeps streamed and edited tokens aligned with submission in %s", (locale) => {
		const onAction = vi.fn();
		const stream = (tokens: string[]) =>
			`root = Form("Settings", [TokenInput("Zones", ${JSON.stringify(tokens)})], "Save", {type: "Save"})`;
		const view = render(<TensquadsRenderer stream={stream(["Riyadh"])} locale={locale} onAction={onAction} />);
		view.rerender(<TensquadsRenderer stream={stream(["Riyadh", "Jeddah"])} locale={locale} onAction={onAction} />);
		expect(screen.getByText("Riyadh")).toBeInTheDocument();
		expect(screen.getByText("Jeddah")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		expect(onAction.mock.calls[0]?.[0].formState.Settings.Zones.value).toBe(
			"[@Riyadh](tag:Riyadh)[@Jeddah](tag:Jeddah)",
		);
		const remove = view.container.querySelector('[data-slot="token-input-token-remove"]');
		expect(remove).not.toBeNull();
		fireEvent.click(remove!);
		view.rerender(
			<TensquadsRenderer stream={stream(["Riyadh", "Jeddah", "Dammam"])} locale={locale} onAction={onAction} />,
		);
		expect(screen.queryByText("Riyadh")).not.toBeInTheDocument();
		expect(screen.queryByText("Dammam")).not.toBeInTheDocument();
		expect(screen.getByText("Jeddah")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		expect(onAction.mock.calls[1]?.[0].formState.Settings.Zones.value).toBe("[@Jeddah](tag:Jeddah)");
	});

	it.each(["en", "ar"] as const)("submits valid text entry form values in %s", (locale) => {
		const onAction = vi.fn();
		const stream =
			'root = Form("Settings", [Textarea("Note", "Add note", "Wrap carefully"), NumberInput("Cap", 500, 50, 5000, 50), TimeInput("Cutoff", "17:30", 24), TokenInput("Zones", ["Riyadh", "Jeddah"]), FileInput("Logo")], "Save", {type: "Save"})';
		render(<TensquadsRenderer stream={stream} locale={locale} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		expect(onAction).toHaveBeenCalledOnce();
		expect(onAction.mock.calls[0]?.[0].formState.Settings).toEqual({
			Note: { value: "Wrap carefully", componentType: "Textarea" },
			Cap: { value: "500", componentType: "NumberInput" },
			Cutoff: { value: "17:30", componentType: "TimeInput" },
			Zones: { value: "[@Riyadh](tag:Riyadh)[@Jeddah](tag:Jeddah)", componentType: "TokenInput" },
			Logo: { value: "", componentType: "FileInput" },
		});
	});
});
