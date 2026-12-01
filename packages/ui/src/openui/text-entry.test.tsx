import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NumberInputOpenUI } from "../react/NumberInput/NumberInput.openui.js";
import { OtpInputOpenUI } from "../react/OtpInput/OtpInput.openui.js";
import { TimeInputOpenUI } from "../react/TimeInput/TimeInput.openui.js";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

afterEach(cleanup);

describe("OpenUI text entry controls", () => {
	it("rejects invalid NumberInput, OtpInput, and TimeInput defaults", () => {
		expect(NumberInputOpenUI.props.safeParse({ label: "Cap", value: 10, min: 50, max: 5000 }).success).toBe(false);
		expect(NumberInputOpenUI.props.safeParse({ label: "Cap", min: 500, max: 50 }).success).toBe(false);
		expect(OtpInputOpenUI.props.safeParse({ label: "Code", length: 2 }).success).toBe(false);
		expect(TimeInputOpenUI.props.safeParse({ label: "Cutoff", value: "25pm" }).success).toBe(false);
	});

	it.each(["en", "ar"] as const)("submits valid text entry form values in %s", (locale) => {
		const onAction = vi.fn();
		const stream =
			'root = Form("Settings", [Textarea("Note", "Add note", "Wrap carefully"), NumberInput("Cap", 500, 50, 5000, 50), PasswordInput("Secret", "Enter secret"), OtpInput("Code", 6, "482910"), TimeInput("Cutoff", "17:30", 24), TokenInput("Zones", ["Riyadh", "Jeddah"]), FileInput("Logo")], "Save", {type: "Save"})';
		render(<TensquadsRenderer stream={stream} locale={locale} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Save" }));
		expect(onAction).toHaveBeenCalledOnce();
		expect(onAction.mock.calls[0]?.[0].formState.Settings).toEqual({
			Note: { value: "Wrap carefully", componentType: "Textarea" },
			Cap: { value: "500", componentType: "NumberInput" },
			Secret: { value: "", componentType: "PasswordInput" },
			Code: { value: "482910", componentType: "OtpInput" },
			Cutoff: { value: "17:30", componentType: "TimeInput" },
			Zones: { value: "[@Riyadh](tag:Riyadh)[@Jeddah](tag:Jeddah)", componentType: "TokenInput" },
			Logo: { value: "", componentType: "FileInput" },
		});
	});
});
