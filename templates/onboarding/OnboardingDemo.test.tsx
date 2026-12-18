// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getMenu } from "./data/menus.js";
import { COMMON_COPY, getPathDataset, INTERVIEW_COPY } from "./data/onboarding-data.js";
import { OnboardingDemo } from "./OnboardingDemo.js";
import { formatOnboardingSar } from "./onboarding-logic.js";

function stubBrowser(reducedMotion = true) {
	vi.stubGlobal("matchMedia", (query: string) => ({
		matches: query.includes("prefers-reduced-motion") ? reducedMotion : false,
		addEventListener() {},
		removeEventListener() {},
	}));
	vi.stubGlobal(
		"ResizeObserver",
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	);
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.scrollIntoView = () => {};
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-onboarding-test]")) {
		const style = document.createElement("style");
		style.textContent = "[popover] { display: block !important }";
		style.setAttribute("data-onboarding-test", "");
		document.head.append(style);
	}
}

beforeEach(() => {
	stubBrowser(true);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe("OnboardingDemo", () => {
	test("keeps a single Petra conversation through stage navigation and expansion", () => {
		const { container } = render(<OnboardingDemo />);
		const nav = screen.getByRole("navigation");
		expect(nav.querySelectorAll('[data-crop="bust"][data-size="24"]')).toHaveLength(5);
		const chat = screen.getByRole("textbox", { name: "Message Petra" });
		fireEvent.click(within(nav).getByRole("button", { name: "Menu" }));
		fireEvent.click(screen.getByRole("button", { name: "Phone" }));
		expect(container.querySelector('[data-phone="true"]')).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Full page" }));
		expect(chat).not.toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: "Ask Petra" }));
		expect(chat).toHaveFocus();
		fireEvent.click(within(nav).getByRole("button", { name: "Launch" }));
		expect(screen.getByText("Order confirmed")).toBeVisible();
		expect(screen.getByRole("textbox", { name: "Message Petra" })).toBe(chat);
	});
	test.each(["market", "website"] as const)("hydrates %s before applying reduced motion", async (stage) => {
		stubBrowser(false);
		const ui = <OnboardingDemo initialStage={stage} />;
		const container = document.createElement("div");
		container.innerHTML = renderToString(ui);
		document.body.append(container);
		stubBrowser(true);
		const onRecoverableError = vi.fn();
		const consoleError = vi.spyOn(console, "error");
		let root: ReturnType<typeof hydrateRoot> | undefined;
		try {
			await act(async () => {
				root = hydrateRoot(container, ui, { onRecoverableError });
			});
			expect(onRecoverableError).not.toHaveBeenCalled();
			expect(consoleError).not.toHaveBeenCalled();
			if (stage === "market") {
				expect(container.querySelector('[data-research-phase="result"]')).toBeInTheDocument();
			} else {
				expect(container.querySelector('[data-website-status="ready"]')).toBeInTheDocument();
			}
		} finally {
			await act(async () => root?.unmount());
			consoleError.mockRestore();
			container.remove();
		}
	});

	test("opens Petra squad panel with running and scheduled tasks", () => {
		render(<OnboardingDemo locale="en" />);
		expect(screen.getByText("Demo data")).toBeTruthy();

		const trigger = screen.getByRole("button", { name: /Petra · Master, Open squad panel/ });
		fireEvent.click(trigger);

		expect(screen.getByText("Scanning district competitors")).toBeTruthy();
		expect(screen.getByText("Competitor price watch")).toBeTruthy();

		const assignButton = screen.getByRole("button", { name: /Assign goal/ });
		fireEvent.click(assignButton);
		expect(screen.getByText("Draft launch announcement")).toBeTruthy();
	});

	test.each(["en", "ar"] as const)("localizes an assigned goal after switching from %s", (locale) => {
		const labels = {
			en: { action: "Assign goal", title: "Draft launch announcement", detail: "Goal queued for Petra" },
			ar: { action: "تعيين هدف", title: "إعداد إعلان الإطلاق", detail: "أُضيف الهدف إلى قائمة بترا" },
		};
		const { rerender } = render(<OnboardingDemo locale={locale} initialSquadOpen />);
		fireEvent.click(screen.getByRole("button", { name: labels[locale].action }));
		expect(
			within(screen.getByText(labels[locale].title).parentElement!).getByText(labels[locale].detail),
		).toBeInTheDocument();

		const nextLocale = locale === "en" ? "ar" : "en";
		rerender(<OnboardingDemo locale={nextLocale} initialSquadOpen />);
		expect(
			within(screen.getByText(labels[nextLocale].title).parentElement!).getByText(labels[nextLocale].detail),
		).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: labels[nextLocale].action }));
		expect(screen.getAllByText(labels[nextLocale].title)).toHaveLength(1);
	});

	test("handles honest fallback in English and Arabic and updates working composer placeholder", () => {
		render(<OnboardingDemo locale="en" />);

		const composer = screen.getByRole("textbox", { name: "Message Petra" });
		fireEvent.change(composer, { target: { value: "Syrian restaurant" } });
		fireEvent.submit(composer.closest("form") as HTMLFormElement);

		expect(screen.getByText(/three complete sample menus/i)).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: /^Burgers/ }));
		fireEvent.click(screen.getByRole("button", { name: /Olaya District · open till 3 am/i }));
		fireEvent.click(screen.getByRole("button", { name: /Mid-range \(SAR 32–36\)/i }));

		expect(composer.getAttribute("placeholder")).toBe("Message Petra without interrupting…");
	});

	test.each(["en", "ar"] as const)("keeps Petra messaging independent of working stages in %s", (locale) => {
		stubBrowser(false);
		const common = COMMON_COPY[locale];
		const reply =
			locale === "en"
				? "Noted — I've shared that with the squad without interrupting their work."
				: "وصلت ملاحظتك — شاركتها مع الفريق دون إيقاف العمل الجاري.";
		for (const phase of ["live", "result"] as const) {
			const view = render(
				<OnboardingDemo
					locale={locale}
					initialStage="market"
					initialResearchPhase={phase}
					initialWebsiteBuildStep={phase === "result" ? 4 : undefined}
				/>,
			);
			const title = screen.getByRole("heading", { level: 1 }).textContent;
			const composer = screen.getByRole("textbox", { name: common.composerLabel });
			expect(composer.getAttribute("placeholder")).toBe(common.composerWorking);
			fireEvent.change(composer, { target: { value: "Please keep the menu simple" } });
			fireEvent.submit(composer.closest("form")!);
			const thread = screen.getByRole("log", { name: common.composerLabel });
			expect(within(thread).getByText("Please keep the menu simple")).toBeTruthy();
			expect(within(thread).getByText(reply)).toBeTruthy();
			expect(view.container.querySelector("[data-onboarding-stage]")?.getAttribute("data-onboarding-stage")).toBe(
				"market",
			);
			expect(view.container.querySelector("[data-research-phase]")?.getAttribute("data-research-phase")).toBe(phase);
			expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(title);
			if (phase === "live") fireEvent.click(screen.getByRole("button", { name: common.viewCompletedResearch }));
			fireEvent.click(screen.getByRole("button", { name: common.buildWebsite }));
			expect(within(screen.getByRole("log")).getByText("Please keep the menu simple")).toBeTruthy();
			for (const text of ["Use large menu photos", "Keep the colours calm"]) {
				const website = view.container.querySelector("[data-website-status]");
				const status = website?.getAttribute("data-website-status");
				const message = screen.getByRole("textbox", { name: common.composerLabel });
				fireEvent.change(message, { target: { value: text } });
				fireEvent.submit(message.closest("form")!);
				expect(view.container.querySelector("[data-onboarding-stage]")?.getAttribute("data-onboarding-stage")).toBe(
					"website",
				);
				expect(view.container.querySelector("[data-website-status]")).toBe(website);
				expect(website?.getAttribute("data-website-status")).toBe(status);
				expect(within(screen.getByRole("log")).getByText(text)).toBeTruthy();
			}
			fireEvent.click(screen.getByRole("button", { name: common.backToResearch }));
			expect(within(screen.getByRole("log")).getByText("Keep the colours calm")).toBeTruthy();
			view.unmount();
		}
	});

	test.each(["burgers", "cafe", "cantina"] as const)("returns the %s stage track to Menu on a new order", (path) => {
		for (const locale of ["en", "ar"] as const) {
			const menu = getMenu(path, locale);
			const view = render(<OnboardingDemo locale={locale} initialStage="menu" initialPath={path} />);
			fireEvent.click(screen.getByRole("button", { name: menu.ui.checkout }));
			expect(screen.getByRole("button", { current: "step" }).textContent).toContain(
				locale === "en" ? "Launch" : "الإطلاق",
			);
			fireEvent.click(screen.getByRole("button", { name: menu.ui.startNew }));
			expect(screen.getByRole("button", { current: "step" }).textContent).toContain(
				locale === "en" ? "Menu" : "القائمة",
			);
			expect(screen.getByRole("button", { name: menu.ui.checkout })).toBeTruthy();
			fireEvent.click(screen.getByRole("button", { name: menu.ui.checkout }));
			expect(screen.getByText(menu.ui.orderConfirmed)).toBeTruthy();
			view.unmount();
		}
	});

	test.each([
		["burgers", "Olaya District", "حي العليا"],
		["cafe", "Cedar Quarter", "حي الأرز"],
		["cantina", "Palm Promenade", "ممشى النخيل"],
	] as const)("offers only the fixed %s district and price before research", (path, districtEn, districtAr) => {
		for (const locale of ["en", "ar"] as const) {
			const copy = INTERVIEW_COPY[locale];
			const pathCopy = copy.byPath[path];
			const district = locale === "en" ? districtEn : districtAr;
			const note =
				locale === "en"
					? `This demo researches ${district} at mid-range prices; with your real store, Machu researches the district and price you choose.`
					: `يدرس هذا العرض التجريبي ${district} بأسعار متوسطة؛ أما لمتجرك الحقيقي، فيدرس ماتشو الحي والفئة السعرية اللذين تختارهما.`;
			const view = render(<OnboardingDemo locale={locale} />);
			fireEvent.click(screen.getByRole("button", { name: copy.q1Chips.find((chip) => chip.path === path)!.label }));
			const districts = within(screen.getByText(pathCopy.q2).parentElement!).getAllByRole("button");
			expect(districts).toHaveLength(1);
			expect(districts[0]).toHaveTextContent(district);
			fireEvent.click(districts[0]!);
			expect(screen.getByText(note)).toBeTruthy();
			const prices = within(screen.getByText(pathCopy.q3).parentElement!).getAllByRole("button");
			expect(prices).toHaveLength(1);
			expect(prices[0]).toHaveTextContent(locale === "en" ? "Mid-range" : "متوسط");
			fireEvent.click(prices[0]!);
			expect(screen.getAllByText(note)).toHaveLength(2);
			fireEvent.click(screen.getByRole("button", { name: COMMON_COPY[locale].startResearch }));
			const title = screen.getByRole("heading", { level: 1 }).textContent;
			expect(title).toContain(district);
			expect(title).toContain(locale === "en" ? "Mid-range" : "متوسط");
			view.unmount();
		}
	});

	test("syncs competitor selection between map pins and table rows and applies filters", () => {
		render(<OnboardingDemo locale="en" initialStage="market" initialPath="burgers" initialResearchPhase="result" />);

		const mapRegion = screen.getByRole("region", { name: /Olaya District/ });
		const pin2 = within(mapRegion).getByRole("button", { name: "2, Olaya Smash House" });
		fireEvent.click(pin2);

		expect(pin2.getAttribute("aria-pressed")).toBe("true");
		const table = screen.getByRole("table", { name: "District burger competitors" });
		const row2 = within(table).getByRole("row", { name: /Olaya Smash House/ });
		expect(row2.getAttribute("aria-selected")).toBe("true");

		const row3 = within(table).getByRole("row", { name: /Stack & Bun/ });
		fireEvent.click(row3);
		expect(row3.getAttribute("aria-selected")).toBe("true");
		const pin3 = within(mapRegion).getByRole("button", { name: "3, Stack & Bun" });
		expect(pin3.getAttribute("aria-pressed")).toBe("true");

		// Apply filter: Premium + Open now => 0 matches => EmptyState with Clear filters
		fireEvent.click(screen.getByRole("radio", { name: "Premium" }));
		fireEvent.click(screen.getByRole("switch", { name: "Open now" }));
		expect(screen.getByText("No competitors match the current filters.")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(screen.getByRole("table", { name: "District burger competitors" })).toBeTruthy();
	});

	test.each(["burgers", "cafe", "cantina"] as const)(
		"keeps filtered %s pins selectable and labels individual competitor prices",
		(path) => {
			for (const locale of ["en", "ar"] as const) {
				const dataset = getPathDataset(path);
				const copy = dataset.copy[locale];
				const view = render(
					<OnboardingDemo
						locale={locale}
						initialStage="market"
						initialPath={path}
						initialResearchPhase="result"
					/>,
				);
				const map = screen.getByRole("region", { name: new RegExp(dataset.districtLabel[locale]) });
				expect(within(map).getAllByRole("button")).toHaveLength(6);
				fireEvent.click(screen.getByRole("radio", { name: copy.filterBudget }));
				const pins = within(map).getAllByRole("button");
				expect(pins.map((pin) => pin.textContent)).toEqual(locale === "en" ? ["3", "5"] : ["٣", "٥"]);
				const table = screen.getByRole("table", { name: copy.tableCaption });
				const priceCard = screen.getByRole("heading", { name: copy.priceChartTitle }).closest("section")!;
				expect(within(table).getAllByRole("row")).toHaveLength(3);
				expect(within(priceCard).getAllByRole("button")).toHaveLength(3);
				for (const pin of pins) {
					fireEvent.click(pin);
					expect(pin.getAttribute("aria-pressed")).toBe("true");
					const name = pin.getAttribute("aria-label")!.split(/[,،] /)[1]!;
					expect(
						within(table)
							.getByRole("row", { name: new RegExp(name) })
							.getAttribute("aria-selected"),
					).toBe("true");
					expect(within(map).getByText(name)).toBeTruthy();
				}
				const priceLegend = priceCard.querySelector('[data-slot="bars-legend"]') as HTMLElement;
				expect(within(priceLegend).getByText(locale === "en" ? "You" : "أنت")).toBeTruthy();
				expect(
					within(priceLegend).getByText(
						locale === "en"
							? `Target price (${formatOnboardingSar(dataset.yourTargetPrice, locale)})`
							: `السعر المستهدف (${formatOnboardingSar(dataset.yourTargetPrice, locale)})`,
						{ normalizer: (text) => text },
					),
				).toBeTruthy();
				expect(screen.queryByText(/^(Area avg|متوسط الحي) \(/)).toBeNull();
				fireEvent.click(screen.getByRole("switch", { name: copy.filterOpenNow }));
				expect(
					within(map)
						.queryAllByRole("button")
						.map((pin) => pin.textContent),
				).toEqual(path === "cantina" ? [] : locale === "en" ? ["3"] : ["٣"]);
				fireEvent.click(screen.getByRole("radio", { name: copy.filterAll }));
				fireEvent.click(screen.getByRole("switch", { name: copy.filterOpenNow }));
				expect(within(map).getAllByRole("button")).toHaveLength(6);
				view.unmount();
			}
		},
	);

	test.each([
		["en", "Halal filter on by default", "Halal"],
		["ar", "فلتر الحلال مفعّل افتراضيًا", "حلال"],
	] as const)("describes Cantina's default dietary filter accurately in %s", (locale, claim, filter) => {
		const view = render(<OnboardingDemo locale={locale} initialStage="website" initialPath="cantina" />);
		expect(screen.getByText(new RegExp(claim))).toBeTruthy();
		const birria = getMenu("cantina", locale).items.find((item) => item.id === "birria_tacos")!;
		const preview = screen.getByAltText(birria.name).parentElement!;
		expect(within(preview).getByText(formatOnboardingSar(46, locale), { normalizer: (text) => text })).toBeTruthy();
		view.unmount();
		render(<OnboardingDemo locale={locale} initialStage="menu" initialPath="cantina" />);
		expect(screen.getByRole("button", { name: filter }).getAttribute("aria-pressed")).toBe("true");
	});

	test.each(["en", "ar"] as const)("exposes the planned and competitor scatter coordinates in %s", (locale) => {
		const dataset = getPathDataset("burgers");
		const copy = dataset.copy[locale];
		render(
			<OnboardingDemo locale={locale} initialStage="market" initialPath="burgers" initialResearchPhase="result" />,
		);
		const scatter = screen.getByRole("region", { name: copy.scatterTitle });
		expect(within(scatter).getByText(copy.scatterXLabel)).toBeInTheDocument();
		expect(within(scatter).getByText(copy.scatterYLabel)).toBeInTheDocument();
		expect(scatter).toHaveAccessibleDescription(
			locale === "en"
				? /^Your spot: Rating 4\.7, Classic burger price \(SAR\) SAR\s34$/
				: /موقعك المقترح: التقييم ٤٫٧، سعر البرجر الكلاسيكي \(ر\.س\).*٣٤/,
		);
		const competitor = within(scatter).getByRole("button", {
			name:
				locale === "en"
					? /^Stack & Bun, Rating 4\.2, Classic burger price \(SAR\) SAR\s32$/
					: /ستاك آند بن، التقييم ٤٫٢، سعر البرجر الكلاسيكي \(ر\.س\).*٣٢/,
		});
		fireEvent.click(competitor);
		expect(competitor).toHaveAttribute("aria-pressed", "true");
		const table = screen.getByRole("table", {
			name: locale === "en" ? "District burger competitors" : "منافسو البرجر في الحي",
		});
		expect(within(table).getByRole("row", { name: locale === "en" ? /Stack & Bun/ : /ستاك آند بن/ })).toHaveAttribute(
			"aria-selected",
			"true",
		);
	});

	test("keeps only ActivityFeed as a live region in the live research phase and renders static stat facts neutrally", () => {
		stubBrowser(false);
		const liveView = render(
			<OnboardingDemo locale="en" initialStage="market" initialPath="burgers" initialResearchPhase="live" />,
		);
		const research = liveView.container.querySelector("[data-research-phase='live']") as HTMLElement;
		const statsGrid = research.querySelector(".ob-research-stats") as HTMLElement;
		expect(statsGrid.querySelectorAll("[aria-live], [role='status']")).toHaveLength(0);
		expect(statsGrid.querySelectorAll(".ts-stat-tile__delta--positive")).toHaveLength(0);

		const feed = within(research).getByRole("region", { name: "Live research activity" });
		expect(feed.querySelectorAll("[aria-live='polite']")).toHaveLength(1);
		expect(research.querySelectorAll("[aria-live], [role='status']")).toHaveLength(1);
		liveView.unmount();

		const resultView = render(
			<OnboardingDemo locale="ar" initialStage="market" initialPath="burgers" initialResearchPhase="result" />,
		);
		const result = resultView.container.querySelector("[data-research-phase='result']") as HTMLElement;
		const resultStats = result.querySelector(".ob-research-stats") as HTMLElement;
		expect(resultStats.querySelectorAll("[aria-live], [role='status']")).toHaveLength(0);
		expect(resultStats.querySelectorAll(".ts-stat-tile__delta--positive")).toHaveLength(0);
		expect(within(resultStats).getByText(formatOnboardingSar(38, "ar"), { normalizer: (text) => text })).toBeTruthy();
		expect(
			within(resultStats).getByText(`سعرك المقترح ${formatOnboardingSar(34, "ar")}`, { normalizer: (text) => text }),
		).toBeTruthy();
	});

	test.each(["en", "ar"] as const)("renders Cantina midnight closing spans and the lunch gap in %s", (locale) => {
		render(
			<OnboardingDemo locale={locale} initialStage="market" initialPath="cantina" initialResearchPhase="result" />,
		);
		const grid = screen.getByRole("table", { name: getPathDataset("cantina").copy[locale].hoursCaption });
		const labels =
			locale === "en"
				? ["Your spot", "Mesa Verde Grill", "Baja Ember", "Norte Kitchen"]
				: ["موقعك المقترح", "ميسا فيردي غريل", "باها إمبر", "مطبخ نورتي"];
		for (const label of labels) {
			const row = within(grid).getByRole("rowheader", { name: label }).closest("tr")!;
			expect(row.querySelector('[data-hour="22"]')).toHaveAccessibleName(locale === "en" ? "open" : "مفتوح");
		}
		expect(within(grid).getByRole("columnheader", { name: locale === "en" ? "23:00" : "٢٣:٠٠" })).toBeInTheDocument();
		const owner = within(grid).getByRole("rowheader", { name: labels[0] }).closest("tr")!;
		const competitorRows = within(grid).getAllByRole("row").slice(1, -1);
		expect(competitorRows).toHaveLength(6);
		for (const hour of [14, 15, 16]) {
			for (const row of competitorRows) {
				expect(row.querySelector(`[data-hour="${hour}"]`)).toHaveAccessibleName(
					locale === "en" ? "closed, gap" : "مغلق، فجوة",
				);
			}
			expect(owner.querySelector(`[data-hour="${hour}"]`)).toHaveAccessibleName(locale === "en" ? "open" : "مفتوح");
		}
	});

	test.each(["en", "ar"] as const)("previews Matcha at the SAR 25 default ordering price in %s", (locale) => {
		for (const step of [2, 4]) {
			const view = render(
				<OnboardingDemo locale={locale} initialStage="website" initialPath="cafe" initialWebsiteBuildStep={step} />,
			);
			const dish = screen.getByAltText(locale === "en" ? "Ceremonial Matcha" : "ماتشا احتفالية").parentElement!;
			expect(
				within(dish).getByText(formatOnboardingSar(25, locale), { normalizer: (text) => text }),
			).toBeInTheDocument();
			expect(
				within(dish).queryByText(formatOnboardingSar(22, locale), { normalizer: (text) => text }),
			).not.toBeInTheDocument();
			view.unmount();
		}
	});

	test("carries applied gap cards from Research into WebsiteBuildFrame", () => {
		render(<OnboardingDemo locale="en" initialStage="market" initialPath="burgers" initialResearchPhase="result" />);

		const unappliedButtons = screen.getAllByRole("button", { name: "Use this", pressed: false });
		expect(unappliedButtons).toHaveLength(1);
		fireEvent.click(unappliedButtons[0] as HTMLElement);
		expect(screen.getAllByRole("button", { name: "Use this", pressed: true })).toHaveLength(3);

		fireEvent.click(screen.getByRole("button", { name: "Build website with these insights" }));

		expect(screen.getByText(/18-minute prep promise and steam-vented cartons/i)).toBeTruthy();
		expect(screen.getByText("Demo data")).toBeTruthy();
	});

	test("switching page locale mid-order updates menu kiosk order lines to Arabic", () => {
		const { rerender } = render(<OnboardingDemo locale="en" initialStage="menu" initialPath="burgers" />);
		expect(screen.getByText("Demo data")).toBeTruthy();
		const orderAsideEn = screen.getByRole("complementary", { name: "Your order" });
		expect(within(orderAsideEn).getByText("Classic Smash")).toBeTruthy();

		rerender(<OnboardingDemo locale="ar" initialStage="menu" initialPath="burgers" />);
		expect(screen.getByText("بيانات تجريبية")).toBeTruthy();
		const orderAsideAr = screen.getByRole("complementary", { name: "طلبك" });
		expect(within(orderAsideAr).getByText("كلاسيك سماش")).toBeTruthy();
	});
});
