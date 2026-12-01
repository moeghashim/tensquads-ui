import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/core/agent";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { SplitButton } from "./SplitButton.js";
import "./SplitButton.openui.js";

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

const popoverStyle = document.createElement("style");
beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
});
afterAll(() => popoverStyle.remove());
afterEach(() => cleanup());

describe("SplitButton", () => {
	it("runs the primary action and opens the attached menu to select an option", () => {
		const onPrimaryClick = vi.fn();
		const onAction = vi.fn();
		const onCsvSelect = vi.fn();

		const { getByRole } = render(
			<SplitButton
				label="Export"
				menuLabel="More export options"
				onPrimaryClick={onPrimaryClick}
				onAction={onAction}
				items={[
					{ value: "csv", label: "Export CSV", onSelect: onCsvSelect },
					{ value: "pdf", label: "Export PDF" },
					{ value: "schedule", label: "Schedule weekly export", separatorBefore: true },
				]}
			/>,
		);

		fireEvent.click(getByRole("button", { name: "Export" }));
		expect(onPrimaryClick).toHaveBeenCalledTimes(1);

		const trigger = getByRole("button", { name: "More export options" });
		fireEvent.click(trigger);

		const csvItem = getByRole("menuitem", { name: "Export CSV" });
		expect(csvItem).toBeInTheDocument();
		expect(getByRole("separator")).toBeInTheDocument();

		fireEvent.click(csvItem);
		expect(onCsvSelect).toHaveBeenCalledTimes(1);
		expect(onAction).toHaveBeenCalledWith("csv");
	});

	it("disables both halves when disabled", () => {
		const { getByRole } = render(
			<SplitButton
				label="Export"
				menuLabel="More export options"
				disabled
				items={[{ value: "csv", label: "Export CSV" }]}
			/>,
		);
		expect(getByRole("button", { name: "Export" })).toBeDisabled();
		expect(getByRole("button", { name: "More export options" })).toBeDisabled();
	});

	it("forwards confirm as data-agent-confirm and requires confirmation through the agent bridge", async () => {
		const onAction = vi.fn();
		const onDelete = vi.fn();
		let approve = false;
		const seenConfirm: Array<string | undefined> = [];
		const agent = createAgent({
			allow: (step) => {
				seenConfirm.push(step.confirm);
				return !step.confirm || approve;
			},
		});

		const { getByRole } = render(
			<SplitButton
				label="Export"
				menuLabel="More export options"
				onAction={onAction}
				items={[
					{ value: "csv", label: "Export CSV" },
					{
						value: "delete",
						label: "Delete export history",
						destructive: true,
						separatorBefore: true,
						confirm: "Deletes the export history permanently.",
						onSelect: onDelete,
					},
				]}
			/>,
		);

		const trigger = getByRole("button", { name: "More export options" });
		fireEvent.click(trigger);
		expect(getByRole("menuitem", { name: "Export CSV" })).not.toHaveAttribute("data-agent-confirm");
		expect(getByRole("menuitem", { name: "Delete export history" })).toHaveAttribute(
			"data-agent-confirm",
			"Deletes the export history permanently.",
		);
		fireEvent.click(trigger);

		const step = { steps: [{ ref: "More export options", action: "press", args: ["Delete export history"] }] };
		const denied = await agent.act(step);
		expect(denied.ok).toBe(false);
		expect(seenConfirm).toContain("Deletes the export history permanently.");
		expect(onAction).not.toHaveBeenCalled();
		expect(onDelete).not.toHaveBeenCalled();

		approve = true;
		const allowed = await agent.act(step);
		expect(allowed.ok, allowed.error?.message).toBe(true);
		expect(onDelete).toHaveBeenCalledTimes(1);
		expect(onAction).toHaveBeenCalledWith("delete");
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/SplitButton/SplitButton.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByRole } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		expect(getByRole("button", { name: locale === "ar" ? "تصدير" : "Export" })).toBeInTheDocument();
		const trigger = getByRole("button", { name: locale === "ar" ? "خيارات تصدير إضافية" : "More export options" });
		expect(trigger).toBeInTheDocument();
		fireEvent.click(trigger);
		expect(
			getByRole("menuitem", { name: locale === "ar" ? "حذف سجل التصدير" : "Delete export history" }),
		).toHaveAttribute(
			"data-agent-confirm",
			locale === "ar" ? "يحذف سجل التصدير نهائيًا." : "Deletes the export history permanently.",
		);
	});
});
