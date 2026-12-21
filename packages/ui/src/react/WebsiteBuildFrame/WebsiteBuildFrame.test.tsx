import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Button } from "../Button/Button.js";
import { Switch, SwitchThumb } from "../Switch/Switch.js";
import { WebsiteBuildFrame, type WebsiteBuildSection } from "./WebsiteBuildFrame.js";

beforeEach(() => {
	Element.prototype.getAnimations = () => [];
});
afterEach(cleanup);

const SAMPLE_SECTIONS: WebsiteBuildSection[] = [
	{
		id: "hero",
		tag: "Open till 3 am — no one else is",
		tagTone: "discovery",
		title: "Crisp smash burgers in Olaya, hot until 3 am",
		stepLabel: "Hero & late-night promise",
		body: "Double-seared beef on toasted brioche, packed in vented boxes.",
		why: "Machu's hours grid found 0 of 6 Olaya competitors open after 01:00.",
		state: "done",
		variant: "hero",
	},
	{
		id: "menu",
		tag: "Priced under the area average",
		tagTone: "success",
		title: "Four focused burgers, made to order",
		stepLabel: "Menu preview",
		body: "Classic Smash at SAR 34.",
		why: "Area average for a classic burger is SAR 38.",
		state: "building",
	},
	{
		id: "location",
		tag: "Olaya · 18:00 – 03:00 daily",
		title: "Location & hours",
		why: "Highlights late-night hours and 12-minute pickup.",
		state: "queued",
	},
];

describe("WebsiteBuildFrame", () => {
	it("forwards the host keyboard handler", () => {
		const onKeyDown = vi.fn();
		render(<WebsiteBuildFrame address="example.test" sections={[]} onKeyDown={onKeyDown} />);
		fireEvent.keyDown(screen.getByRole("radio", { name: "Mobile" }), { key: "ArrowRight" });
		expect(onKeyDown).toHaveBeenCalledOnce();
		expect(onKeyDown.mock.calls[0]?.[0].key).toBe("ArrowRight");
	});

	it("preserves UI SDK accordion slots on every section trigger", async () => {
		const { container } = render(<WebsiteBuildFrame address="nightgriddle.sa" sections={SAMPLE_SECTIONS} />);
		expect(container.querySelector('[data-slot="accordion"]')).not.toBeNull();
		const items = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="accordion-item"]'));
		expect(items).toHaveLength(SAMPLE_SECTIONS.length);
		const sections = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="website-build-frame-section"]'));
		expect(sections).toHaveLength(SAMPLE_SECTIONS.length);
		for (const section of sections) {
			expect(section.querySelector('[data-slot="accordion-header"]')).not.toBeNull();
			const trigger = section.querySelector<HTMLButtonElement>('[data-slot="accordion-trigger"]');
			expect(trigger).not.toBeNull();
			expect(trigger).toHaveAttribute("data-slot", "accordion-trigger");
			expect(trigger).toHaveAttribute("aria-expanded", "false");
			if (!trigger) continue;
			fireEvent.click(trigger);
			expect(trigger).toHaveAttribute("aria-expanded", "true");
			await waitFor(() => {
				const controlsId = trigger.getAttribute("aria-controls");
				expect(controlsId).toBeTruthy();
				const panel = section.querySelector<HTMLElement>('[data-slot="accordion-panel"]');
				expect(panel).not.toBeNull();
				expect(panel).toHaveAttribute("id", controlsId);
			});
		}
	});

	it.each(["Enter", " "])("toggles a section on %s without handling descendant keys twice", (key) => {
		const { container } = render(<WebsiteBuildFrame address="example.test" sections={SAMPLE_SECTIONS} />);
		const section = container.querySelector('[data-section-id="hero"]') as HTMLElement;
		const trigger = section.querySelector<HTMLButtonElement>('[data-slot="accordion-trigger"]') as HTMLButtonElement;
		fireEvent.keyDown(section, { key });
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		fireEvent.keyDown(trigger, { key });
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		fireEvent.keyDown(section, { key });
		expect(trigger).toHaveAttribute("aria-expanded", "false");
	});

	it("renders browser chrome, address, status badge, and all three build states", () => {
		const { container } = render(
			<WebsiteBuildFrame address="nightgriddle.sa" status="building" sections={SAMPLE_SECTIONS} />,
		);

		expect(screen.getByText("nightgriddle.sa")).toBeInTheDocument();
		expect(container.querySelector('[data-slot="website-build-frame-chrome"]')?.textContent).toContain("Building");

		const heroSection = container.querySelector('[data-section-id="hero"]');
		const menuSection = container.querySelector('[data-section-id="menu"]');
		const locationSection = container.querySelector('[data-section-id="location"]');

		expect(heroSection).toHaveAttribute("data-state", "done");
		expect(heroSection?.textContent).toContain("Double-seared beef on toasted brioche");
		expect(heroSection?.querySelector('[data-slot="website-build-frame-skeleton"]')).toBeNull();

		expect(menuSection).toHaveAttribute("data-state", "building");
		expect(menuSection?.querySelector('[data-slot="website-build-frame-building"]')).not.toBeNull();
		expect(menuSection?.querySelector('[data-slot="website-build-frame-skeleton"]')).not.toBeNull();

		expect(locationSection).toHaveAttribute("data-state", "queued");
		expect(locationSection?.querySelector('[data-slot="website-build-frame-skeleton"]')).not.toBeNull();
	});

	it("opens one why note at a time with Angkor's portrait on click and keyboard Enter, and closes on Escape", () => {
		const onSelectedSectionChange = vi.fn();
		const { container } = render(
			<WebsiteBuildFrame
				address="nightgriddle.sa"
				status="ready"
				sections={SAMPLE_SECTIONS}
				onSelectedSectionChange={onSelectedSectionChange}
			/>,
		);

		const heroSection = container.querySelector('[data-section-id="hero"]') as HTMLElement;
		const menuSection = container.querySelector('[data-section-id="menu"]') as HTMLElement;
		const heroTrigger = heroSection.querySelector<HTMLButtonElement>(
			'[data-slot="accordion-trigger"]',
		) as HTMLButtonElement;
		const menuTrigger = menuSection.querySelector<HTMLButtonElement>(
			'[data-slot="accordion-trigger"]',
		) as HTMLButtonElement;

		// Click opens hero why note
		fireEvent.click(heroSection);
		expect(heroSection).toHaveAttribute("data-selected", "true");
		expect(heroTrigger).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByText("Why Angkor built this")).toBeInTheDocument();
		expect(screen.getByText(/0 of 6 Olaya competitors/)).toBeInTheDocument();
		expect(within(heroSection).getByRole("img", { name: /Angkor/i })).toBeInTheDocument();
		expect(onSelectedSectionChange).toHaveBeenLastCalledWith("hero");

		// Activating menu trigger via Enter switches selection so only one why note is open
		menuTrigger.focus();
		fireEvent.click(menuTrigger);
		expect(heroSection).toHaveAttribute("data-selected", "false");
		expect(menuSection).toHaveAttribute("data-selected", "true");
		expect(screen.queryByText(/0 of 6 Olaya competitors/)).toBeNull();
		expect(screen.getByText(/Area average for a classic burger/)).toBeInTheDocument();

		// Escape closes the open why note
		fireEvent.keyDown(menuSection, { key: "Escape" });
		expect(menuSection).toHaveAttribute("data-selected", "false");
		expect(screen.queryByText(/Area average for a classic burger/)).toBeNull();
		expect(onSelectedSectionChange).toHaveBeenLastCalledWith(null);
	});

	it.each(["rail", "trigger", "surface"] as const)(
		"closes a why note opened from the %s on Escape and restores focus to its opener",
		(entry) => {
			const onSelectedSectionChange = vi.fn();
			const { container } = render(
				<WebsiteBuildFrame
					address="nightgriddle.sa"
					sections={SAMPLE_SECTIONS}
					onSelectedSectionChange={onSelectedSectionChange}
				/>,
			);
			const section = container.querySelector('[data-section-id="hero"]') as HTMLElement;
			const rail = screen.getByRole("list", { name: "Build steps" });
			const step = within(rail).getByRole("button", { name: /Hero & late-night promise/ });
			const trigger = section.querySelector<HTMLButtonElement>(
				'[data-slot="accordion-trigger"]',
			) as HTMLButtonElement;
			const opener = entry === "rail" ? step : trigger;

			opener.focus();
			fireEvent.click(entry === "surface" ? section : opener);
			expect(opener).toHaveAttribute("aria-expanded", "true");
			expect(screen.getByText(/0 of 6 Olaya competitors/)).toBeInTheDocument();
			fireEvent.keyDown(opener, { key: "Escape" });
			expect(screen.queryByText(/0 of 6 Olaya competitors/)).not.toBeInTheDocument();
			expect(opener).toHaveAttribute("aria-expanded", "false");
			expect(opener).toHaveFocus();
			expect(onSelectedSectionChange).toHaveBeenLastCalledWith(null);
		},
	);

	it("ignores clicks on nested interactive children inside a section", () => {
		const onCta = vi.fn();
		const first = SAMPLE_SECTIONS[0];
		expect(first).toBeDefined();
		if (!first) return;
		const sections: WebsiteBuildSection[] = [
			{
				...first,
				children: <Button onClick={onCta}>Order from interactive menu</Button>,
			},
		];
		const { container } = render(<WebsiteBuildFrame address="nightgriddle.sa" sections={sections} />);
		const heroSection = container.querySelector('[data-section-id="hero"]') as HTMLElement;

		fireEvent.click(screen.getByRole("button", { name: "Order from interactive menu" }));
		expect(onCta).toHaveBeenCalledTimes(1);
		expect(heroSection).toHaveAttribute("data-selected", "false");
	});

	it.each([
		["done", "body", "wrapped"],
		["done", "body", "for"],
		["done", "children", "wrapped"],
		["done", "children", "for"],
	] as const)("activates a %s section's %s %s label without toggling its why note", (state, slot, association) => {
		const onSelectedSectionChange = vi.fn();
		const content =
			association === "wrapped" ? (
				<label>
					<input type="checkbox" />
					<span>Delivery</span>
				</label>
			) : (
				<>
					<input id="delivery" type="checkbox" />
					<label htmlFor="delivery">
						<span>Delivery</span>
					</label>
				</>
			);
		const { container } = render(
			<WebsiteBuildFrame
				address="example.test"
				sections={[
					{
						id: "delivery",
						tag: "Delivery",
						title: "Delivery options",
						why: "Local demand",
						state,
						[slot]: content,
					},
				]}
				onSelectedSectionChange={onSelectedSectionChange}
			/>,
		);
		const section = container.querySelector('[data-section-id="delivery"]') as HTMLElement;
		const checkbox = screen.getByRole("checkbox", { name: "Delivery" });
		const labelText = within(section).getByText("Delivery", { selector: "label span" });

		fireEvent.click(labelText);
		expect(checkbox).toBeChecked();
		expect(section).toHaveAttribute("data-selected", "false");
		expect(onSelectedSectionChange).not.toHaveBeenCalled();

		fireEvent.click(section);
		expect(section).toHaveAttribute("data-selected", "true");
		onSelectedSectionChange.mockClear();
		fireEvent.click(labelText);
		expect(checkbox).not.toBeChecked();
		expect(section).toHaveAttribute("data-selected", "true");
		expect(onSelectedSectionChange).not.toHaveBeenCalled();
	});

	it("toggles a nested div-rendered Switch in a section body without changing the why note state", () => {
		const onCheckedChange = vi.fn();
		const first = SAMPLE_SECTIONS[0];
		expect(first).toBeDefined();
		if (!first) return;
		const sections: WebsiteBuildSection[] = [
			{
				...first,
				body: (
					<Switch aria-label="Late-night delivery" render={<div />} onCheckedChange={onCheckedChange}>
						<SwitchThumb />
					</Switch>
				),
			},
		];
		const { container } = render(
			<WebsiteBuildFrame address="nightgriddle.sa" sections={sections} defaultSelectedSectionId="hero" />,
		);
		const heroSection = container.querySelector('[data-section-id="hero"]') as HTMLElement;
		const toggle = screen.getByRole("switch", { name: "Late-night delivery" });

		expect(heroSection).toHaveAttribute("data-selected", "true");
		expect(toggle).toHaveAttribute("aria-checked", "false");

		fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-checked", "true");
		expect(onCheckedChange).toHaveBeenCalledTimes(1);
		expect(heroSection).toHaveAttribute("data-selected", "true");
	});

	it("ignores clicks on ARIA interactive roles, contenteditable, and non-negative tabindex while allowing inert descendants", () => {
		const first = SAMPLE_SECTIONS[0];
		expect(first).toBeDefined();
		if (!first) return;
		const sections: WebsiteBuildSection[] = [
			{
				...first,
				body: (
					<div>
						{createElement("div", { role: "checkbox", "aria-checked": "false", "aria-label": "Extra cheese" })}
						{createElement("div", { role: "slider", "aria-valuenow": 5, "aria-label": "Spice level" })}
						<div contentEditable suppressContentEditableWarning data-testid="editable">
							Note
						</div>
						{createElement("div", { tabIndex: 0, "data-testid": "focusable" }, "Focusable card")}
						<div contentEditable={false} data-testid="non-editable">
							Static label
						</div>
						<div tabIndex={-1} data-testid="neg-tabindex">
							Programmatic focus only
						</div>
					</div>
				),
			},
		];
		const { container } = render(<WebsiteBuildFrame address="nightgriddle.sa" sections={sections} />);
		const heroSection = container.querySelector('[data-section-id="hero"]') as HTMLElement;

		fireEvent.click(screen.getByRole("checkbox", { name: "Extra cheese" }));
		fireEvent.click(screen.getByRole("slider", { name: "Spice level" }));
		fireEvent.click(screen.getByTestId("editable"));
		fireEvent.click(screen.getByTestId("focusable"));
		expect(heroSection).toHaveAttribute("data-selected", "false");

		fireEvent.click(screen.getByTestId("non-editable"));
		expect(heroSection).toHaveAttribute("data-selected", "true");

		fireEvent.click(screen.getByTestId("neg-tabindex"));
		expect(heroSection).toHaveAttribute("data-selected", "false");
	});

	it("supports controlled selectedSectionId", () => {
		const onSelectedSectionChange = vi.fn();
		const { container, rerender } = render(
			<WebsiteBuildFrame
				address="nightgriddle.sa"
				selectedSectionId="hero"
				onSelectedSectionChange={onSelectedSectionChange}
				sections={SAMPLE_SECTIONS}
			/>,
		);
		const heroSection = container.querySelector('[data-section-id="hero"]') as HTMLElement;
		const menuSection = container.querySelector('[data-section-id="menu"]') as HTMLElement;

		expect(heroSection).toHaveAttribute("data-selected", "true");
		expect(menuSection).toHaveAttribute("data-selected", "false");

		fireEvent.click(
			menuSection.querySelector<HTMLButtonElement>('[data-slot="accordion-trigger"]') as HTMLButtonElement,
		);
		expect(onSelectedSectionChange).toHaveBeenLastCalledWith("menu");
		expect(heroSection).toHaveAttribute("data-selected", "true");
		expect(menuSection).toHaveAttribute("data-selected", "false");

		rerender(
			<WebsiteBuildFrame
				address="nightgriddle.sa"
				selectedSectionId="menu"
				onSelectedSectionChange={onSelectedSectionChange}
				sections={SAMPLE_SECTIONS}
			/>,
		);
		expect(heroSection).toHaveAttribute("data-selected", "false");
		expect(menuSection).toHaveAttribute("data-selected", "true");
	});

	it("switches device width and mirrors frame content dir/lang when frame locale changes inside an English page", () => {
		const onDeviceChange = vi.fn();
		const onFrameLocaleChange = vi.fn();
		const { container } = render(
			<WebsiteBuildFrame
				address="nightgriddle.sa"
				locale="en"
				defaultSelectedSectionId="hero"
				sections={SAMPLE_SECTIONS}
				onDeviceChange={onDeviceChange}
				onFrameLocaleChange={onFrameLocaleChange}
			/>,
		);

		const browser = container.querySelector('[data-slot="website-build-frame-browser"]') as HTMLElement;
		const content = container.querySelector('[data-slot="website-build-frame-content"]') as HTMLElement;

		expect(browser).toHaveAttribute("data-device", "desktop");
		expect(content).toHaveAttribute("lang", "en");
		expect(content).toHaveAttribute("dir", "ltr");

		// Switch device to mobile
		fireEvent.click(screen.getByRole("radio", { name: "Mobile" }));
		expect(browser).toHaveAttribute("data-device", "mobile");
		expect(onDeviceChange).toHaveBeenCalledWith("mobile");

		// Switch frame locale to Arabic inside the English page
		fireEvent.click(screen.getByRole("radio", { name: "العربية" }));
		expect(content).toHaveAttribute("lang", "ar");
		expect(content).toHaveAttribute("dir", "rtl");
		expect(screen.getByText("لماذا بنى أنغكور هذا القسم")).toBeInTheDocument();
		expect(onFrameLocaleChange).toHaveBeenCalledWith("ar");
	});

	it("supports controlled device and frameLocale props", () => {
		const onDeviceChange = vi.fn();
		const onFrameLocaleChange = vi.fn();
		const { container, rerender } = render(
			<WebsiteBuildFrame
				address="nightgriddle.sa"
				device="desktop"
				frameLocale="en"
				sections={SAMPLE_SECTIONS}
				onDeviceChange={onDeviceChange}
				onFrameLocaleChange={onFrameLocaleChange}
			/>,
		);

		const browser = container.querySelector('[data-slot="website-build-frame-browser"]') as HTMLElement;
		const content = container.querySelector('[data-slot="website-build-frame-content"]') as HTMLElement;

		fireEvent.click(screen.getByRole("radio", { name: "Mobile" }));
		expect(onDeviceChange).toHaveBeenCalledWith("mobile");
		expect(browser).toHaveAttribute("data-device", "desktop");

		rerender(
			<WebsiteBuildFrame
				address="nightgriddle.sa"
				device="mobile"
				frameLocale="ar"
				sections={SAMPLE_SECTIONS}
				onDeviceChange={onDeviceChange}
				onFrameLocaleChange={onFrameLocaleChange}
			/>,
		);
		expect(browser).toHaveAttribute("data-device", "mobile");
		expect(content).toHaveAttribute("dir", "rtl");
		expect(content).toHaveAttribute("lang", "ar");
	});

	it("renders optional build steps rail mirroring sections and lets steps toggle why notes", () => {
		const { container, rerender } = render(
			<WebsiteBuildFrame address="nightgriddle.sa" sections={SAMPLE_SECTIONS} showSteps />,
		);

		const rail = container.querySelector('[data-slot="website-build-frame-steps"]') as HTMLElement;
		expect(rail).toBeInTheDocument();
		const stepButtons = within(rail).getAllByRole("button");
		expect(stepButtons).toHaveLength(3);
		expect(stepButtons[0]).toHaveAttribute("data-state", "done");
		expect(stepButtons[1]).toHaveAttribute("data-state", "building");
		expect(stepButtons[2]).toHaveAttribute("data-state", "queued");

		const firstStep = stepButtons[0];
		expect(firstStep).toBeDefined();
		if (!firstStep) return;
		fireEvent.click(firstStep);
		expect(firstStep).toHaveAttribute("aria-current", "true");
		expect(screen.getByText("Why Angkor built this")).toBeInTheDocument();

		rerender(<WebsiteBuildFrame address="nightgriddle.sa" sections={SAMPLE_SECTIONS} showSteps={false} />);
		expect(container.querySelector('[data-slot="website-build-frame-steps"]')).toBeNull();
	});

	it("shows the step label once when stepLabel or its title fallback matches tag", () => {
		const sections: WebsiteBuildSection[] = [
			{
				id: "same-step-label",
				tag: "Late-night hero",
				title: "Crisp smash burgers in Olaya",
				stepLabel: "Late-night hero",
				why: "Gap after 01:00.",
				state: "done",
			},
			{
				id: "same-title-fallback",
				tag: "Location & hours",
				title: "Location & hours",
				why: "Shows evening hours.",
				state: "queued",
			},
			{
				id: "distinct",
				tag: "Priced under area average",
				title: "Four focused burgers",
				stepLabel: "Menu preview",
				why: "Under SAR 38 average.",
				state: "building",
			},
		];
		const { container } = render(<WebsiteBuildFrame address="nightgriddle.sa" sections={sections} showSteps />);
		const rail = container.querySelector('[data-slot="website-build-frame-steps"]') as HTMLElement;
		const steps = within(rail).getAllByRole("button");
		expect(steps).toHaveLength(3);

		expect(steps[0]?.querySelector(".ts-wbf__step-title")?.textContent).toBe("Late-night hero");
		expect(steps[0]?.querySelector(".ts-wbf__step-tag")).toBeNull();

		expect(steps[1]?.querySelector(".ts-wbf__step-title")?.textContent).toBe("Location & hours");
		expect(steps[1]?.querySelector(".ts-wbf__step-tag")).toBeNull();

		expect(steps[2]?.querySelector(".ts-wbf__step-title")?.textContent).toBe("Menu preview");
		expect(steps[2]?.querySelector(".ts-wbf__step-tag")?.textContent).toBe("Priced under area average");
	});

	it("renders Arabic RTL outer chrome and labels when locale is ar", () => {
		const { container } = render(
			<WebsiteBuildFrame address="nightgriddle.sa" locale="ar" status="ready" sections={SAMPLE_SECTIONS} />,
		);

		expect(screen.getByText("خطوات البناء")).toBeInTheDocument();
		expect(screen.getByText("جاهز")).toBeInTheDocument();
		const content = container.querySelector('[data-slot="website-build-frame-content"]');
		expect(content).toHaveAttribute("lang", "ar");
		expect(content).toHaveAttribute("dir", "rtl");
	});

	it("renders English and Arabic OpenUI fixtures without errors", () => {
		const enStream = readFileSync(resolve(import.meta.dirname, "WebsiteBuildFrame.fixture.en.txt"), "utf8");
		const arStream = readFileSync(resolve(import.meta.dirname, "WebsiteBuildFrame.fixture.ar.txt"), "utf8");
		const errors: unknown[] = [];

		const { unmount } = render(
			<TensquadsRenderer stream={enStream} locale="en" onError={(list) => errors.push(...list)} />,
		);
		expect(errors).toEqual([]);
		expect(screen.getByText("nightgriddle.sa")).toBeInTheDocument();
		expect(screen.getByText("Crisp smash burgers in Olaya, hot until 3 am")).toBeInTheDocument();
		unmount();

		render(<TensquadsRenderer stream={arStream} locale="ar" onError={(list) => errors.push(...list)} />);
		expect(errors).toEqual([]);
		expect(screen.getByText("برجر سماش مقرمش في العليا، ساخن حتى ٣ فجراً")).toBeInTheDocument();
	});

	it("applies late streamed device and locale while keeping control labels in the page locale", () => {
		const onError = vi.fn();
		const prefix = `root = WebsiteBuildFrame("nightgriddle.sa", ${JSON.stringify(SAMPLE_SECTIONS)}`;
		const { container, rerender } = render(
			<TensquadsRenderer
				stream='root = WebsiteBuildFrame("nightgriddle.sa", [{"id": "hero"'
				locale="en"
				isStreaming={true}
				onError={onError}
			/>,
		);
		expect(container.querySelector('[data-slot="website-build-frame"]')).toBeNull();

		rerender(<TensquadsRenderer stream={prefix} locale="en" isStreaming={true} onError={onError} />);
		const initialRoot = container.querySelector('[data-slot="website-build-frame"]');
		const menuContent = () =>
			container.querySelector('[data-section-id="menu"] [data-slot="website-build-frame-section-content"]');
		const initialContent = menuContent();
		expect(initialContent).toHaveAttribute("inert");
		expect(initialRoot).toHaveAttribute("data-device", "desktop");
		expect(initialRoot).toHaveAttribute("data-frame-locale", "en");

		rerender(
			<TensquadsRenderer stream={`${prefix}, "mobile", "ar")`} locale="en" isStreaming={false} onError={onError} />,
		);
		const root = container.querySelector('[data-slot="website-build-frame"]');
		expect(root).toBe(initialRoot);
		expect(menuContent()).toBe(initialContent);
		const content = container.querySelector('[data-slot="website-build-frame-content"]');
		expect(root).toHaveAttribute("data-device", "mobile");
		expect(root).toHaveAttribute("data-frame-locale", "ar");
		expect(content).toHaveAttribute("lang", "ar");
		expect(content).toHaveAttribute("dir", "rtl");
		// Outer control labels follow OpenUILocaleContext ("en"), not the streamed frame locale ("ar")
		expect(screen.getByRole("radio", { name: "Mobile" })).toHaveAttribute("aria-checked", "true");
		expect(screen.getByText("Build steps")).toBeInTheDocument();
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
	});

	it("preserves reader switches across partial trailing arguments with unchanged device and locale", () => {
		const onError = vi.fn();
		const prefix = `root = WebsiteBuildFrame("nightgriddle.sa", ${JSON.stringify(SAMPLE_SECTIONS)}, "mobile", "ar"`;
		const { container, rerender } = render(
			<TensquadsRenderer stream={prefix} locale="en" isStreaming={true} onError={onError} />,
		);

		const root = container.querySelector('[data-slot="website-build-frame"]');
		expect(root).toHaveAttribute("data-device", "mobile");
		expect(root).toHaveAttribute("data-frame-locale", "ar");

		fireEvent.click(screen.getByRole("radio", { name: "Desktop" }));
		fireEvent.click(screen.getByRole("radio", { name: "English" }));
		expect(root).toHaveAttribute("data-device", "desktop");
		expect(root).toHaveAttribute("data-frame-locale", "en");

		for (const [suffix, isStreaming, status] of [
			[', "rea', true, "building"],
			[', "ready"', true, "ready"],
			[', "ready", "ang', true, "ready"],
			[', "ready", "angkor", true)', false, "ready"],
		] as const) {
			rerender(
				<TensquadsRenderer stream={`${prefix}${suffix}`} locale="en" isStreaming={isStreaming} onError={onError} />,
			);
			const updatedRoot = container.querySelector('[data-slot="website-build-frame"]');
			expect(updatedRoot).toBe(root);
			expect(updatedRoot).toHaveAttribute("data-device", "desktop");
			expect(updatedRoot).toHaveAttribute("data-frame-locale", "en");
			expect(updatedRoot).toHaveAttribute("data-status", status);
			expect(screen.getByRole("radio", { name: "Desktop" })).toHaveAttribute("aria-checked", "true");
			expect(screen.getByRole("radio", { name: "English" })).toHaveAttribute("aria-checked", "true");
			expect(container.querySelector('[data-slot="website-build-frame-content"]')).toHaveAttribute("dir", "ltr");
		}
		expect(onError.mock.calls.flatMap((call) => call[0] ?? [])).toEqual([]);
	});

	describe("build states", () => {
		const states = ["queued", "building", "done"] as const;
		const sectionIn = (state: (typeof states)[number]): WebsiteBuildSection => ({
			id: "menu",
			tag: "Priced under the area average",
			title: "Four focused burgers",
			body: "Classic Smash SAR 34.",
			children: <Button>Open menu</Button>,
			why: "Area average is SAR 38.",
			state,
		});
		const parts = (section: Element) =>
			Array.from(section.querySelectorAll<HTMLElement>('[data-slot="website-build-frame-skeleton"]')).map(
				(element) => element.dataset.part,
			);

		it("shows placeholders for the title, body and content block until the section is done", () => {
			const { container, rerender } = render(
				<WebsiteBuildFrame address="a.test" sections={[sectionIn("queued")]} />,
			);
			const section = container.querySelector('[data-section-id="menu"]') as HTMLElement;
			expect(section).toHaveAttribute("data-state", "queued");
			expect(parts(section)).toEqual(["title", "body", "children"]);
			expect(section.querySelector('[data-slot="website-build-frame-building"]')).toBeNull();
			const trigger = section.querySelector('[data-slot="accordion-trigger"]') as HTMLElement;
			// The visual title is hidden from assistive technology while queued; the name says the state once.
			expect(trigger).toHaveAccessibleName("Priced under the area averageFour focused burgers — Queued");

			rerender(<WebsiteBuildFrame address="a.test" sections={[sectionIn("building")]} />);
			expect(section).toHaveAttribute("data-state", "building");
			expect(parts(section)).toEqual(["title", "body", "children"]);
			expect(section.querySelector('[data-slot="website-build-frame-building"]')).toHaveTextContent("Building");
			expect(trigger).toHaveAccessibleName("Priced under the area averageBuildingFour focused burgers");

			rerender(<WebsiteBuildFrame address="a.test" sections={[sectionIn("done")]} />);
			expect(section).toHaveAttribute("data-state", "done");
			expect(parts(section)).toEqual([]);
			expect(section.querySelector('[data-slot="website-build-frame-building"]')).toBeNull();
		});

		it("keeps the same content nodes in every state so the frame keeps its block size", () => {
			const { container, rerender } = render(
				<WebsiteBuildFrame address="a.test" sections={[sectionIn("queued")]} />,
			);
			const section = container.querySelector('[data-section-id="menu"]') as HTMLElement;
			const title = section.querySelector(".ts-wbf__section-title");
			const body = section.querySelector(".ts-wbf__section-body");
			const children = section.querySelector(".ts-wbf__section-children");
			expect(body).toHaveTextContent("Classic Smash SAR 34.");
			expect(children).not.toBeNull();
			for (const state of ["building", "done"] as const) {
				rerender(<WebsiteBuildFrame address="a.test" sections={[sectionIn(state)]} />);
				expect(container.querySelector('[data-section-id="menu"]')).toBe(section);
				expect(section.querySelector(".ts-wbf__section-title")).toBe(title);
				expect(section.querySelector(".ts-wbf__section-body")).toBe(body);
				expect(section.querySelector(".ts-wbf__section-children")).toBe(children);
			}
		});

		it("uses default placeholders when the host passes no body or children", () => {
			const bare: WebsiteBuildSection = {
				id: "hours",
				tag: "Hours",
				title: "Location & hours",
				why: "x",
				state: "queued",
			};
			const { container, rerender } = render(<WebsiteBuildFrame address="a.test" sections={[bare]} />);
			const section = container.querySelector('[data-section-id="hours"]') as HTMLElement;
			expect(section.querySelectorAll(".ts-wbf__skeleton-block")).toHaveLength(2);
			rerender(<WebsiteBuildFrame address="a.test" sections={[{ ...bare, state: "done" }]} />);
			expect(section.querySelectorAll('[data-slot="website-build-frame-skeleton"]')).toHaveLength(0);
		});

		it("adds no default placeholder to a section that has a body but no children", () => {
			const { container } = render(
				<WebsiteBuildFrame address="a.test" sections={[{ ...sectionIn("building"), children: undefined }]} />,
			);
			const section = container.querySelector('[data-section-id="menu"]') as HTMLElement;
			expect(parts(section)).toEqual(["title", "body"]);
			expect(section.querySelectorAll(".ts-wbf__skeleton-block")).toHaveLength(0);
		});

		it.each(states)("makes the content of a %s section inert only until it is done", (state) => {
			const { container } = render(<WebsiteBuildFrame address="a.test" sections={[sectionIn(state)]} />);
			const content = container.querySelector('[data-slot="website-build-frame-section-content"]') as HTMLElement;
			const trigger = container.querySelector('[data-slot="accordion-trigger"]') as HTMLElement;
			if (state === "done") {
				expect(content).not.toHaveAttribute("inert");
			} else {
				expect(content).toHaveAttribute("inert");
				expect(content).toContainElement(container.querySelector(".ts-wbf__section-children button"));
			}
			// The section trigger stays outside the inert content, so the why note stays reachable.
			expect(content).not.toContainElement(trigger);
		});

		it("does not remount a section when the selection, device or frame language changes", () => {
			const { container, rerender } = render(
				<WebsiteBuildFrame address="a.test" sections={[sectionIn("building")]} device="desktop" frameLocale="en" />,
			);
			const title = container.querySelector(".ts-wbf__section-title");
			const content = container.querySelector('[data-slot="website-build-frame-section-content"]');
			expect(content).toHaveAttribute("inert");
			rerender(
				<WebsiteBuildFrame
					address="a.test"
					sections={[sectionIn("building")]}
					device="mobile"
					frameLocale="ar"
					selectedSectionId="menu"
				/>,
			);
			expect(container.querySelector(".ts-wbf__section-title")).toBe(title);
			expect(container.querySelector('[data-slot="website-build-frame-section-content"]')).toBe(content);
			expect(container.querySelector('[data-section-id="menu"]')).toHaveAttribute("data-selected", "true");
		});
	});

	it("runs each callback ref cleanup once on replacement or unmount", () => {
		const disconnect = vi.fn();
		const first = vi.fn(() => disconnect);
		const second = vi.fn(() => disconnect);
		const { rerender, unmount } = render(
			<WebsiteBuildFrame address="a.test" sections={SAMPLE_SECTIONS} ref={first} />,
		);
		expect(disconnect).not.toHaveBeenCalled();
		rerender(<WebsiteBuildFrame address="a.test" sections={SAMPLE_SECTIONS} ref={second} />);
		expect(first).toHaveBeenCalledTimes(1);
		expect(disconnect).toHaveBeenCalledTimes(1);
		unmount();
		expect(second).toHaveBeenCalledTimes(1);
		expect(disconnect).toHaveBeenCalledTimes(2);
	});

	describe("followBuild", () => {
		afterEach(() => {
			vi.restoreAllMocks();
		});

		const stateList = (active: number): WebsiteBuildSection[] =>
			SAMPLE_SECTIONS.map((section, index) => ({
				...section,
				state: index < active ? "done" : index === active ? "building" : "queued",
			}));

		function createScroller(reduced = false) {
			const container = document.body.appendChild(document.createElement("div"));
			container.style.overflowY = "auto";
			if (reduced) container.setAttribute("data-ts-motion-reduced", "");
			Object.defineProperty(container, "scrollHeight", { value: 2000 });
			Object.defineProperty(container, "clientHeight", { value: 500 });
			const scrollTo = vi.fn();
			Object.defineProperty(container, "scrollTo", { value: scrollTo });
			const pageScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
			return { container, scrollTo, pageScroll };
		}

		function renderInScroller(props: { active: number; followBuild?: boolean; reduced?: boolean }) {
			const scroller = createScroller(props.reduced);
			const view = (active: number) => (
				<WebsiteBuildFrame address="a.test" sections={stateList(active)} followBuild={props.followBuild ?? true} />
			);
			const utils = render(view(props.active), { container: scroller.container });
			return { ...utils, ...scroller, advance: (active: number) => utils.rerender(view(active)) };
		}

		it("scrolls the nearest scroll container when a section starts building, without moving focus", () => {
			const { scrollTo, advance } = renderInScroller({ active: 0 });
			const before = document.activeElement;
			advance(1);
			expect(scrollTo).toHaveBeenCalledTimes(1);
			expect(scrollTo.mock.calls[0]?.[0]).toMatchObject({ behavior: "smooth" });
			expect(document.activeElement).toBe(before);
			advance(1);
			expect(scrollTo).toHaveBeenCalledTimes(1);
		});

		it.each([
			["15%", 315],
			["40px", 350],
		] as const)("reserves %s padding and the section margin in a 500px container", (padding, top) => {
			const { container, advance, scrollTo, pageScroll } = renderInScroller({ active: 0 });
			container.style.scrollPaddingBlockStart = padding;
			const menu = container.querySelector<HTMLElement>('[data-section-id="menu"]')!;
			menu.style.scrollMarginBlockStart = "10px";
			vi.spyOn(menu, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 400));
			advance(1);
			expect(scrollTo).toHaveBeenCalledWith({ top, behavior: "smooth" });
			expect(pageScroll).not.toHaveBeenCalled();
		});

		it.each([
			["15%", 300],
			["40px", 350],
		] as const)("reserves %s padding and the section margin in a 600px viewport", (padding, top) => {
			const { container, advance, scrollTo, pageScroll } = renderInScroller({ active: 0 });
			container.style.overflowY = "visible";
			const root = document.documentElement;
			vi.spyOn(root, "clientHeight", "get").mockReturnValue(600);
			const previous = root.style.scrollPaddingBlockStart;
			root.style.scrollPaddingBlockStart = padding;
			try {
				const menu = container.querySelector<HTMLElement>('[data-section-id="menu"]')!;
				menu.style.scrollMarginBlockStart = "10px";
				vi.spyOn(menu, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 400));
				advance(1);
				expect(pageScroll).toHaveBeenCalledWith({ top, behavior: "smooth" });
				expect(scrollTo).not.toHaveBeenCalled();
			} finally {
				root.style.scrollPaddingBlockStart = previous;
			}
		});

		it("does not scroll on mount for a section that is already building", () => {
			const { scrollTo, pageScroll } = renderInScroller({ active: 1 });
			expect(pageScroll).not.toHaveBeenCalled();
			expect(scrollTo).not.toHaveBeenCalled();
		});

		it("does not scroll while focus is inside a section of the frame", () => {
			const { scrollTo, advance, container } = renderInScroller({ active: 0 });
			const trigger = container.querySelector(
				'[data-section-id="hero"] [data-slot="accordion-trigger"]',
			) as HTMLElement;
			trigger.focus();
			advance(1);
			expect(scrollTo).not.toHaveBeenCalled();
			expect(trigger).toHaveFocus();
		});

		it("does not scroll when followBuild is off", () => {
			const { scrollTo, advance } = renderInScroller({ active: 0, followBuild: false });
			advance(1);
			expect(scrollTo).not.toHaveBeenCalled();
		});

		it("scrolls instantly with reduced motion", () => {
			const { scrollTo, advance } = renderInScroller({ active: 0, reduced: true });
			advance(1);
			expect(scrollTo).toHaveBeenCalledTimes(1);
			expect(scrollTo.mock.calls[0]?.[0]).toMatchObject({ behavior: "instant" });
		});

		it("passes followBuild through the OpenUI definition", () => {
			const errors: unknown[] = [];
			const { container, scrollTo, pageScroll } = createScroller();
			const view = (active: number, device: string, locale: string) => (
				<TensquadsRenderer
					stream={`root = WebsiteBuildFrame("a.test", ${JSON.stringify(stateList(active))}, "${device}", "${locale}", "building", "angkor", false, true)`}
					locale="en"
					onError={(list) => errors.push(...list)}
				/>
			);
			const { rerender } = render(view(0, "desktop", "en"), { container });
			expect(scrollTo).not.toHaveBeenCalled();
			expect(pageScroll).not.toHaveBeenCalled();
			rerender(view(1, "mobile", "ar"));
			expect(scrollTo).toHaveBeenCalledTimes(1);
			expect(pageScroll).not.toHaveBeenCalled();
			expect(errors).toEqual([]);
			expect(document.querySelector('[data-slot="website-build-frame"]')).not.toBeNull();
			expect(document.querySelector('[data-slot="website-build-frame-steps"]')).toBeNull();
		});
	});
});
