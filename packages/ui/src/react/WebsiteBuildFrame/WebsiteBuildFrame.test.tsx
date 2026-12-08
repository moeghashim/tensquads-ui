import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Button } from "../Button/Button.js";
import { WebsiteBuildFrame, type WebsiteBuildSection } from "./WebsiteBuildFrame.js";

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
	it("names the frame group and preserves host accessible names", () => {
		const { rerender } = render(<WebsiteBuildFrame address="example.test" sections={[]} />);
		expect(screen.getByRole("group", { name: "Website build preview" })).toBeInTheDocument();
		rerender(<WebsiteBuildFrame address="example.test" sections={[]} locale="ar" />);
		expect(screen.getByRole("group", { name: "معاينة بناء الموقع" })).toBeInTheDocument();
		rerender(<WebsiteBuildFrame address="example.test" sections={[]} aria-label="Custom preview" />);
		expect(screen.getByRole("group", { name: "Custom preview" })).toBeInTheDocument();
		rerender(
			<>
				<h2 id="preview-title">Named site</h2>
				<WebsiteBuildFrame address="example.test" sections={[]} aria-labelledby="preview-title" />
			</>,
		);
		expect(screen.getByRole("group", { name: "Named site" })).not.toHaveAttribute("aria-label");
	});

	it.each(["Enter", " "])("toggles a section on %s without handling descendant keys twice", (key) => {
		const { container } = render(<WebsiteBuildFrame address="example.test" sections={SAMPLE_SECTIONS} />);
		const section = container.querySelector('[data-section-id="hero"]') as HTMLElement;
		const trigger = within(section).getByRole("button");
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
		const heroTrigger = within(heroSection).getByRole("button");
		const menuTrigger = within(menuSection).getByRole("button");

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
			const trigger = within(section).getByRole("button");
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

			fireEvent.click(entry === "surface" ? section : opener);
			const mobile = screen.getByRole("radio", { name: "Mobile" });
			mobile.focus();
			fireEvent.keyDown(mobile, { key: "Escape" });
			expect(screen.queryByText(/0 of 6 Olaya competitors/)).not.toBeInTheDocument();
			expect(opener).toHaveFocus();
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
});
