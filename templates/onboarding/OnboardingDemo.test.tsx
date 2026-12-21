// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { buildRailModel } from "./BuildRail.js";
import {
	BUILD_TICKS,
	buildDelay,
	buildSnapshot,
	RESEARCH_REPORT_HOLD,
	RESEARCH_TICKS,
	researchDelay,
	researchSnapshot,
} from "./build-progress.js";
import { getMenu } from "./data/menus.js";
import {
	COMMON_COPY,
	getPathDataset,
	INTERVIEW_COPY,
	ONBOARDING_STAGES,
	PETRA_BAR_COPY,
} from "./data/onboarding-data.js";
import { INITIAL_INTERVIEW_STATE, type InterviewState } from "./InterviewStage.js";
import { OnboardingDemo } from "./OnboardingDemo.js";
import { formatOnboardingSar, resolveWebsiteSections } from "./onboarding-logic.js";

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
	test("keeps one Petra text box through stage navigation and expansion", () => {
		const { container } = render(<OnboardingDemo />);
		const nav = screen.getByRole("navigation");
		expect(nav.querySelectorAll('[data-crop="bust"][data-size="24"]')).toHaveLength(5);
		// Idea: the interview is the work view and owns the only Petra text box.
		expect(screen.getAllByRole("textbox")).toEqual([screen.getByRole("textbox", { name: "Message Petra" })]);
		fireEvent.click(within(nav).getByRole("button", { name: "Menu" }));
		// From Market on, the Petra bar owns the only text box.
		expect(screen.queryByRole("textbox", { name: "Message Petra" })).toBeNull();
		const chat = screen.getByRole("textbox", { name: "Ask Petra" });
		expect(screen.getAllByRole("textbox", { name: /Petra/ })).toEqual([chat]);
		fireEvent.click(screen.getByRole("button", { name: "Phone" }));
		expect(container.querySelector('[data-phone="true"]')).toBeTruthy();
		fireEvent.change(chat, { target: { value: "Keep the menu short" } });
		fireEvent.click(screen.getByRole("button", { name: "Full page" }));
		expect(chat).not.toBeVisible();
		fireEvent.click(screen.getByRole("button", { name: "Ask Petra" }));
		expect(chat).toHaveFocus();
		expect(chat).toHaveValue("Keep the menu short");
		fireEvent.click(within(nav).getByRole("button", { name: "Launch" }));
		expect(screen.getByText("Order confirmed")).toBeVisible();
		expect(screen.getByRole("textbox", { name: "Ask Petra" })).toBe(chat);
	});

	test("Petra shares one unsent draft across Market and Idea until Start over", () => {
		render(<OnboardingDemo initialStage="market" initialResearchPhase="result" />);
		const nav = within(screen.getByRole("navigation"));
		const bar = () => screen.getByRole("textbox", { name: "Ask Petra" });
		const idea = () => screen.getByRole("textbox", { name: "Message Petra" });
		fireEvent.change(bar(), { target: { value: "A café" } });
		fireEvent.click(nav.getByRole("button", { name: "Idea" }));
		expect(idea()).toHaveValue("A café");
		fireEvent.change(idea(), { target: { value: "A café near the park" } });
		fireEvent.click(nav.getByRole("button", { name: "Market" }));
		expect(bar()).toHaveValue("A café near the park");
		fireEvent.click(nav.getByRole("button", { name: "Launch" }));
		fireEvent.click(screen.getByRole("button", { name: "Publish store with Petra" }));
		expect(bar()).toHaveValue("A café near the park");
		fireEvent.click(screen.getByRole("button", { name: "Start over" }));
		expect(idea()).toHaveValue("");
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

		expect(composer).toHaveValue("");
		expect(screen.getByText(/three complete sample menus/i)).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: /^Burgers/ }));
		fireEvent.click(screen.getByRole("button", { name: /Olaya District · open till 3 am/i }));
		fireEvent.click(screen.getByRole("button", { name: /Mid-range \(SAR 32–36\)/i }));

		expect(composer.getAttribute("placeholder")).toBe("Message Petra without interrupting…");
	});

	test.each(["en", "ar"] as const)("keeps Petra messaging independent of working stages in %s", (locale) => {
		stubBrowser(false);
		const common = COMMON_COPY[locale];
		const bar = PETRA_BAR_COPY[locale];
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
			const composer = screen.getByRole("textbox", { name: bar.inputLabel });
			expect(composer.getAttribute("placeholder")).toBe(bar.inputLabel);
			fireEvent.change(composer, { target: { value: "Please keep the menu simple" } });
			fireEvent.submit(composer.closest("form")!);
			expect(composer).toHaveValue("");
			const thread = screen.getByRole("log", { name: bar.logLabel });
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
				const message = screen.getByRole("textbox", { name: bar.inputLabel });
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

	test("Menu offers only the voice question and cannot bypass checkout through Petra", () => {
		const { container } = render(<OnboardingDemo initialStage="menu" />);
		const suggestions = within(container.querySelector<HTMLElement>(".ob-petra-bar__chips")!);
		const expectMenuSuggestions = () => {
			expect(suggestions.getAllByRole("button")).toHaveLength(1);
			expect(suggestions.getByRole("button", { name: "How does voice ordering work?" })).toBeInTheDocument();
			expect(suggestions.queryByRole("button", { name: /Launch/ })).toBeNull();
		};
		expectMenuSuggestions();
		const order = within(screen.getByRole("complementary", { name: "Your order" }));
		for (const decrease of order.getAllByRole("button", { name: /^Decrease .* quantity$/ })) {
			fireEvent.click(decrease);
		}
		expect(order.getByRole("button", { name: "Place order" })).toBeDisabled();
		expectMenuSuggestions();
		expect(within(screen.getByRole("navigation")).getByRole("button", { name: "Launch" })).toBeEnabled();
	});

	test("Petra offers Next from Market to Website and from Website to Menu", () => {
		render(<OnboardingDemo initialStage="market" initialResearchPhase="result" />);
		fireEvent.click(screen.getByRole("button", { name: "Next · Website" }));
		fireEvent.click(screen.getByRole("button", { name: "Next · Menu" }));
		expect(screen.getByRole("button", { current: "step" })).toHaveTextContent("Menu");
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

describe("OnboardingDemo build status rail", () => {
	const stages = ["idea", "market", "website", "menu", "launch"] as const;
	const rail = () => screen.getByRole("region", { name: "Build status" });
	const now = () => within(rail()).getByRole("group", { name: "Now" });

	afterEach(() => {
		vi.useRealTimers();
	});

	test.each(stages)("the %s rail is read-only and one Petra text box exists", (stage) => {
		render(<OnboardingDemo initialStage={stage} initialResearchPhase={stage === "market" ? "result" : undefined} />);
		expect(screen.getAllByRole("region", { name: "Build status" })).toHaveLength(1);
		expect(within(rail()).queryAllByRole("textbox")).toHaveLength(0);
		expect(within(rail()).queryAllByRole("button")).toHaveLength(0);
		expect(within(rail()).getAllByRole("listitem").length).toBeGreaterThan(0);
		const petraBoxes = screen.getAllByRole("textbox", { name: /Petra/ });
		expect(petraBoxes).toHaveLength(1);
		expect(petraBoxes[0]).toHaveAccessibleName(stage === "idea" ? "Message Petra" : "Ask Petra");
	});

	test("fills the brief in the rail as Petra's answers arrive", () => {
		render(<OnboardingDemo />);
		expect(within(now()).getByText("Petra is writing your brief")).toBeInTheDocument();
		expect(within(now()).getByText("0 of 3 answers")).toBeInTheDocument();
		const field = (label: string) => within(now()).getByText(label).closest("[data-state]") as HTMLElement;
		expect(field("Business")).toHaveAttribute("data-state", "waiting");
		expect(field("Location and hours")).toHaveAttribute("data-state", "empty");
		fireEvent.click(screen.getByRole("button", { name: "Late-night smash burgers" }));
		expect(field("Business")).toHaveAttribute("data-state", "filled");
		expect(within(field("Business")).getByText("Late-night smash burgers")).toBeInTheDocument();
		expect(field("Location and hours")).toHaveAttribute("data-state", "waiting");
		expect(within(now()).getByText("1 of 3 answers")).toBeInTheDocument();
		expect(screen.queryByText("Answer Petra’s questions to complete your business brief.")).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Olaya District · open till 3 am" }));
		fireEvent.click(screen.getByRole("button", { name: "Mid-range (SAR 32–36)" }));
		expect(within(now()).getByText("Petra has your brief")).toBeInTheDocument();
		expect(within(now()).getByText("3 of 3 answers · ready for market research")).toBeInTheDocument();
		expect(within(now()).queryByText("Petra is writing your brief")).toBeNull();
	});

	test("the Market scene, the feed and the stat tiles read one research tick", () => {
		stubBrowser(false);
		vi.useFakeTimers();
		const { container } = render(
			<OnboardingDemo initialStage="market" initialPath="burgers" initialResearchPhase="live" />,
		);
		const feedStates = () =>
			within(screen.getByRole("region", { name: "Live research activity" }))
				.getAllByRole("listitem")
				.map((item) => item.getAttribute("data-state"));
		const findings = () => container.querySelectorAll('[data-slot="search-activity-finding"]').length;
		const landed = () => container.querySelectorAll('[data-landed="true"]').length;
		expect(findings()).toBe(0);
		for (let tick = 0; tick < RESEARCH_TICKS; tick += 1) {
			act(() => {
				vi.advanceTimersByTime(researchDelay(tick));
			});
			const done = feedStates().filter((state) => state === "done").length;
			expect(findings()).toBe(done);
			expect(landed()).toBe(done);
		}
		expect(feedStates()).toEqual(["done", "done", "done", "done"]);
		expect(within(now()).getByText("Machu finished the market check")).toBeInTheDocument();
		expect(within(now()).getByText("4 searches · 41 sources read")).toBeInTheDocument();
		expect(rail()).toHaveAttribute("data-complete");
		act(() => {
			vi.advanceTimersByTime(RESEARCH_REPORT_HOLD);
		});
		expect(container.querySelector('[data-research-phase="result"]')).toBeInTheDocument();
		expect(findings()).toBe(4);
	});

	test("the Website map and the frame show the same section in work", () => {
		stubBrowser(false);
		vi.useFakeTimers();
		const { container } = render(<OnboardingDemo initialStage="website" />);
		const inWork = (slot: string) =>
			Array.from(container.querySelectorAll(`[data-slot="${slot}"][data-state="building"]`)).map((node) =>
				node.getAttribute("data-section-id"),
			);
		for (let tick = 1; tick < BUILD_TICKS; tick += 1) {
			expect(inWork("site-build-map-chip")).toEqual(inWork("website-build-frame-section"));
			expect(inWork("site-build-map-chip")).toHaveLength(tick % 2);
			act(() => {
				vi.advanceTimersByTime(buildDelay(tick));
			});
		}
		expect(inWork("site-build-map-chip")).toEqual([]);
		expect(container.querySelector('[data-website-status="ready"]')).toBeInTheDocument();
		expect(within(now()).getByText("Angkor finished your website")).toBeInTheDocument();
	});

	test("a location chip replaces a typed location and clears the typed price", () => {
		render(<OnboardingDemo />);
		fireEvent.click(screen.getByRole("button", { name: "Late-night smash burgers" }));
		const input = screen.getByRole("textbox", { name: "Message Petra" });
		for (const value of ["Downtown until midnight", "SAR 40"]) {
			fireEvent.change(input, { target: { value } });
			fireEvent.submit(input.closest("form")!);
		}
		expect(now()).toHaveTextContent("Downtown until midnight");
		expect(now()).toHaveTextContent("SAR 40");
		fireEvent.click(screen.getByRole("button", { name: "Olaya District · open till 3 am" }));
		expect(now()).toHaveTextContent("2 of 3 answers");
		expect(now()).not.toHaveTextContent("SAR 40");
		expect(screen.queryByRole("button", { name: "Start market research" })).toBeNull();
	});

	test("returning through Idea keeps the café insight on the site and in the rail until a new run", () => {
		render(<OnboardingDemo />);
		const nav = within(screen.getByRole("navigation"));
		fireEvent.click(screen.getByRole("button", { name: "Specialty coffee & matcha café" }));
		fireEvent.click(screen.getByRole("button", { name: "Cedar Quarter · open from 6 am" }));
		fireEvent.click(screen.getByRole("button", { name: "Mid-range (SAR 20–24)" }));
		fireEvent.click(nav.getByRole("button", { name: "Market" }));
		fireEvent.click(screen.getByRole("button", { name: "Use this", pressed: false }));
		fireEvent.click(nav.getByRole("button", { name: "Idea" }));
		fireEvent.click(nav.getByRole("button", { name: "Website" }));
		expect(within(rail()).getByRole("list", { name: "Done" })).toHaveTextContent("3 insights picked");
		expect(screen.getByText(/Every drink lets guests pick temperature/)).toBeInTheDocument();
		fireEvent.click(nav.getByRole("button", { name: "Market" }));
		expect(screen.getAllByRole("button", { name: "Use this", pressed: true })).toHaveLength(3);
		fireEvent.click(nav.getByRole("button", { name: "Idea" }));
		fireEvent.click(screen.getByRole("button", { name: "Start market research" }));
		expect(screen.getAllByRole("button", { name: "Use this", pressed: true })).toHaveLength(2);
	});

	test("starting research preserves a frozen completed website in the frame and map", () => {
		const { container } = render(<OnboardingDemo initialWebsiteBuildStep={4} />);
		fireEvent.click(screen.getByRole("button", { name: "Late-night smash burgers" }));
		fireEvent.click(screen.getByRole("button", { name: "Olaya District · open till 3 am" }));
		fireEvent.click(screen.getByRole("button", { name: "Mid-range (SAR 32–36)" }));
		fireEvent.click(screen.getByRole("button", { name: "Start market research" }));
		fireEvent.click(screen.getByRole("button", { name: "Build website with these insights" }));
		expect(within(now()).getByText("Angkor finished your website")).toBeInTheDocument();
		for (const slot of ["site-build-map-chip", "website-build-frame-section"]) {
			expect(container.querySelectorAll(`[data-slot="${slot}"][data-state="done"]`)).toHaveLength(4);
		}
	});

	test("Start over restores the frozen menu section before navigating directly to Website", () => {
		const { container } = render(<OnboardingDemo initialStage="launch" initialWebsiteBuildStep={2} />);
		fireEvent.click(screen.getByRole("button", { name: "Publish store with Petra" }));
		fireEvent.click(screen.getByRole("button", { name: "Start over" }));
		fireEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "Website" }));
		for (const slot of ["site-build-map-chip", "website-build-frame-section"]) {
			expect(container.querySelector(`[data-slot="${slot}"][data-state="building"]`)).toHaveAttribute(
				"data-section-id",
				"menu",
			);
		}
	});

	test("Market navigation uses the café chosen in Idea for the report, Done list and log", () => {
		render(<OnboardingDemo />);
		fireEvent.click(screen.getByRole("button", { name: "Specialty coffee & matcha café" }));
		fireEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "Market" }));
		expect(
			screen.getByRole("heading", { level: 1, name: /^Cedar Quarter café market research/ }),
		).toBeInTheDocument();
		const done = within(rail()).getByRole("list", { name: "Done" });
		expect(within(done).getByText("Specialty coffee & matcha café")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Conversation" }));
		expect(screen.getByRole("log")).toHaveTextContent("Specialty coffee & matcha café");
	});

	test("a direct Website link shows the same single update in the bar and open conversation", () => {
		render(<OnboardingDemo initialStage="website" />);
		const message = screen.getByText(/^I’m Petra. Your site is ready/).textContent;
		fireEvent.click(screen.getByRole("button", { name: "Conversation" }));
		const lines = within(screen.getByRole("log")).getAllByRole("paragraph");
		expect(lines.map((line) => line.textContent)).toEqual([message]);
	});

	test("Website follows the Market note and its reply, and the latest update replaces the reply in the bar", () => {
		render(<OnboardingDemo initialStage="market" initialResearchPhase="result" />);
		const input = screen.getByRole("textbox", { name: "Ask Petra" });
		fireEvent.change(input, { target: { value: "Keep the photos" } });
		fireEvent.submit(input.closest("form")!);
		fireEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "Website" }));
		const log = screen.getByRole("log");
		expect(log.textContent).toMatch(/Keep the photos.*Noted.*Your site is ready/);
		expect(log.textContent?.endsWith(PETRA_BAR_COPY.en.intro.websiteDone)).toBe(true);
		fireEvent.click(screen.getByRole("button", { name: "Conversation" }));
		expect(screen.getByText(PETRA_BAR_COPY.en.intro.websiteDone)).toBeInTheDocument();
	});

	test("switching language translates interview choices, stage updates and suggestion replies in order", () => {
		const view = render(<OnboardingDemo />);
		fireEvent.click(screen.getByRole("button", { name: "Late-night smash burgers" }));
		fireEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "Market" }));
		fireEvent.click(screen.getByRole("button", { name: "What are they checking?" }));
		fireEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "Website" }));
		view.rerender(<OnboardingDemo locale="ar" />);
		const log = screen.getByRole("log", { name: "المحادثة مع بترا" });
		const bar = PETRA_BAR_COPY.ar;
		expect(log).toHaveTextContent(INTERVIEW_COPY.ar.q1);
		expect(log).toHaveTextContent(INTERVIEW_COPY.ar.q1Chips[0]!.label);
		expect(log).toHaveTextContent(bar.intro.marketDone);
		expect(log).toHaveTextContent(bar.ask.market.label);
		expect(log).toHaveTextContent(bar.ask.market.reply);
		expect(log.textContent?.endsWith(bar.intro.websiteDone)).toBe(true);
		expect(log).not.toHaveTextContent(/Machu|burgers|Your site/);
	});

	test.each([1, 2])("Market keeps %i answered turns and hides the pending question", (count) => {
		render(<OnboardingDemo />);
		const first = "Late-night smash burgers";
		const second = "Olaya District · open till 3 am";
		fireEvent.click(screen.getByRole("button", { name: first }));
		if (count === 2) fireEvent.click(screen.getByRole("button", { name: second }));
		fireEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "Market" }));
		fireEvent.click(screen.getByRole("button", { name: "Conversation" }));
		const log = within(screen.getByRole("log", { name: "Conversation with Petra" }));
		const questions = INTERVIEW_COPY.en.byPath.burgers;
		expect(log.getByText(first)).toBeInTheDocument();
		expect(log.getByText(INTERVIEW_COPY.en.q1)).toBeInTheDocument();
		if (count === 2) {
			expect(log.getByText(questions.q2)).toBeInTheDocument();
			expect(log.getByText(second)).toBeInTheDocument();
		}
		expect(log.queryByText(count === 1 ? questions.q2 : questions.q3)).toBeNull();
		expect(log.getByText(PETRA_BAR_COPY.en.intro.marketDone)).toBeInTheDocument();
		expect(log.getAllByText(/I[’']m Petra/)).toHaveLength(1);
	});

	test.each(["en", "ar"] as const)(
		"Market feed labels allow distances and times but no result counts (%s)",
		(locale) => {
			for (const path of ["burgers", "cafe", "cantina"] as const) {
				const dataset = getPathDataset(path);
				for (let tick = 0; tick <= RESEARCH_TICKS; tick++) {
					const { feedSteps } = researchSnapshot(tick, dataset, locale);
					for (const { label } of feedSteps) {
						const work = label.replace(/[0-9٠-٩]+ (?:km|كم)|[0-9٠-٩]{2}:[0-9٠-٩]{2}/g, "");
						expect(work).not.toMatch(/[0-9٠-٩]/);
					}
				}
			}
		},
	);

	test.each(["en", "ar"] as const)(
		"Market names only reading pills and shares each source pair with the feed and rail (%s)",
		(locale) => {
			for (const path of ["burgers", "cafe", "cantina"] as const) {
				for (let tick = 0; tick <= RESEARCH_TICKS; tick++) {
					const run = researchSnapshot(tick, getPathDataset(path), locale);
					expect(run.sources).toHaveLength(8);
					expect(run.feedSteps).toHaveLength(4);
					const reading = run.sources.filter((source) => source.state === "reading");
					const prefix = locale === "ar" ? "قراءة: " : "Reading · ";
					if (reading.length) {
						expect(reading.map((source) => prefix + source.label)).toContain(run.sceneStatus);
					} else {
						expect(run.sceneStatus.startsWith(prefix)).toBe(false);
					}
					for (const [index, step] of run.feedSteps.entries()) {
						const pair = run.sources.slice(index * 2, index * 2 + 2);
						for (const pill of pair) {
							expect(step.detail).toContain(pill.label);
							if (!run.done && index === Math.max(0, run.current)) expect(run.railStatus).toContain(pill.label);
						}
						if (step.state === "running" && pair.every((pill) => pill.state === "done")) {
							expect(run.sceneStatus).toBe(locale === "ar" ? "تلخيص النتائج" : "Summarizing results");
						}
					}
				}
			}
		},
	);

	describe.each(["en", "ar"] as const)("the Idea Done line in the rail (%s)", (locale) => {
		const separator = locale === "ar" ? "، " : " · ";
		const sections = resolveWebsiteSections("burgers", locale, []);
		const railAt = (interview: InterviewState) =>
			buildRailModel({
				stage: "market",
				locale,
				path: "burgers",
				interview,
				research: researchSnapshot(0, getPathDataset("burgers"), locale),
				build: buildSnapshot(0, sections, locale),
				appliedGapCount: 0,
				menuItemCount: 12,
				published: false,
			}).stages.find((item) => item.id === "idea");

		test("shows only the business when the owner skips to Market after one answer", () => {
			const answer1 = locale === "ar" ? "برغر مشوي" : "Grilled burgers";
			const idea = railAt({ ...INITIAL_INTERVIEW_STATE, selectedPath: "burgers", answer1 });
			expect(idea?.detail).toBe(answer1);
		});

		test("shows only the business and district after two answers", () => {
			const idea = railAt({
				...INITIAL_INTERVIEW_STATE,
				selectedPath: "burgers",
				answer1: locale === "ar" ? "برغر مشوي" : "Grilled burgers",
				answer2: locale === "ar" ? "وسط البلد" : "Downtown",
			});
			expect(idea?.detail).toBe(locale === "ar" ? "برغر مشوي، وسط البلد" : "Grilled burgers · Downtown");
		});

		test("shows the typed answers", () => {
			const typed =
				locale === "ar"
					? (["برغر مشوي", "وسط البلد حتى منتصف الليل", "٤٠ ريال"] as const)
					: (["Grilled burgers", "Downtown until midnight", "SAR 40"] as const);
			const idea = railAt({
				...INITIAL_INTERVIEW_STATE,
				selectedPath: "burgers",
				answer1: typed[0],
				answer2: typed[1],
				answer3: typed[2],
			});
			expect(idea?.state).toBe("done");
			expect(idea?.detail).toBe(typed.join(separator));
			expect(idea?.detail).not.toMatch(/[٠-٩]\s*·|·\s*[٠-٩]/);
		});

		test("shows the chosen chips", () => {
			const copy = INTERVIEW_COPY[locale];
			const byPath = copy.byPath.burgers;
			const idea = railAt({
				...INITIAL_INTERVIEW_STATE,
				selectedPath: "burgers",
				answer1: { list: "q1Chips" },
				answer2: { chip: 0 },
				answer3: { chip: 0 },
			});
			const chip = copy.q1Chips.find((item) => item.path === "burgers")?.label;
			expect(idea?.detail).toBe([chip, byPath.q2Chips[0], byPath.q3Chips[0]].join(separator));
			expect(idea?.detail).not.toMatch(/[٠-٩]\s*·|·\s*[٠-٩]/);
		});

		test("uses the sample values for a stage opened by URL", () => {
			const chip = INTERVIEW_COPY[locale].q1Chips.find((item) => item.path === "burgers")?.label;
			const dataset = getPathDataset("burgers");
			expect(railAt(INITIAL_INTERVIEW_STATE)?.detail).toBe(
				[chip, dataset.districtLabel[locale], COMMON_COPY[locale].researchPriceLevel].join(separator),
			);
		});
	});

	test("Arabic rail and strip keep middle dots away from Arabic-Indic digits", () => {
		const sections = resolveWebsiteSections("burgers", "ar", []);
		for (const { id: stage } of ONBOARDING_STAGES) {
			for (const tick of [0, 1, 2, 6, BUILD_TICKS, RESEARCH_TICKS]) {
				const research = researchSnapshot(tick, getPathDataset("burgers"), "ar");
				const rail = buildRailModel({
					stage,
					locale: "ar",
					path: "burgers",
					interview: INITIAL_INTERVIEW_STATE,
					research,
					build: buildSnapshot(tick, sections, "ar"),
					appliedGapCount: 2,
					menuItemCount: 12,
					published: tick === RESEARCH_TICKS,
				});
				for (const line of [
					rail.heading,
					rail.stepText,
					rail.title,
					rail.status,
					rail.stripName,
					research.sceneStatus,
					...rail.stages.map((item) => item.detail),
				]) {
					expect(line).not.toMatch(/[٠-٩]\s*·|·\s*[٠-٩]/);
				}
			}
		}
	});

	test("after a finished interview Petra's Market update does not introduce her again", () => {
		render(<OnboardingDemo />);
		fireEvent.click(screen.getByRole("button", { name: "Late-night smash burgers" }));
		fireEvent.click(screen.getByRole("button", { name: "Olaya District · open till 3 am" }));
		fireEvent.click(screen.getByRole("button", { name: "Mid-range (SAR 32–36)" }));
		fireEvent.click(screen.getByRole("button", { name: "Start market research" }));
		fireEvent.click(screen.getByRole("button", { name: "Conversation" }));
		const log = within(screen.getByRole("log", { name: "Conversation with Petra" }));
		expect(log.getAllByText(/I[’']m Petra/)).toHaveLength(1);
		expect(log.getByText(PETRA_BAR_COPY.en.intro.marketDone)).toBeInTheDocument();
		expect(log.getByText(INTERVIEW_COPY.en.q1)).toBeInTheDocument();
	});

	test.each(["en", "ar"] as const)(
		"a stage opened by URL shows only the current stage with an introduction, never an unanswered question (%s)",
		(locale) => {
			render(<OnboardingDemo initialStage="market" initialResearchPhase="result" locale={locale} />);
			fireEvent.click(screen.getByRole("button", { name: PETRA_BAR_COPY[locale].conversation }));
			const log = within(screen.getByRole("log", { name: PETRA_BAR_COPY[locale].logLabel }));
			expect(
				log.getByText(`${PETRA_BAR_COPY[locale].introduction} ${PETRA_BAR_COPY[locale].intro.marketDone}`),
			).toBeInTheDocument();
			expect(log.queryByText(INTERVIEW_COPY[locale].q1)).toBeNull();
			expect(log.queryByText(INTERVIEW_COPY[locale].greeting)).toBeNull();
		},
	);

	test("opens and closes the conversation above the Petra bar with focus restored", () => {
		render(<OnboardingDemo initialStage="market" initialResearchPhase="result" />);
		const toggle = screen.getByRole("button", { name: "Conversation" });
		expect(toggle).toHaveAttribute("aria-expanded", "false");
		expect(screen.queryByRole("log")).toBeNull();
		fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-expanded", "true");
		const log = screen.getByRole("log", { name: "Conversation with Petra" });
		fireEvent.keyDown(log, { key: "Escape" });
		expect(toggle).toHaveAttribute("aria-expanded", "false");
		expect(toggle).toHaveFocus();
		const input = screen.getByRole("textbox", { name: "Ask Petra" });
		fireEvent.change(input, { target: { value: "Keep it calm" } });
		fireEvent.submit(input.closest("form")!);
		expect(toggle).toHaveAttribute("aria-expanded", "true");
		expect(within(screen.getByRole("log")).getByText("Keep it calm")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "What are they checking?" }));
		expect(
			within(screen.getByRole("log")).getAllByText(/Machu reads maps, reviews, menus and social posts/),
		).toHaveLength(1);
	});

	test("the phone status strip opens the panel in a drawer", () => {
		render(<OnboardingDemo initialStage="market" initialResearchPhase="result" />);
		const strip = screen.getByRole("button", { name: /^Build status · Step 2 of 5 · Machu finished/ });
		fireEvent.click(strip);
		const sheet = screen.getByRole("dialog", { name: "Build status" });
		expect(within(sheet).getByRole("region", { name: "Build status" })).toBeInTheDocument();
		expect(within(sheet).queryAllByRole("textbox")).toHaveLength(0);
	});

	test("a stage opened by URL shows earlier stages as done and never replays them", () => {
		stubBrowser(false);
		render(<OnboardingDemo initialStage="website" initialWebsiteBuildStep={4} />);
		const done = within(rail()).getByRole("list", { name: "Done" });
		expect(
			within(done)
				.getAllByRole("listitem")
				.map((item) => item.textContent),
		).toEqual([expect.stringContaining("Idea"), expect.stringContaining("Market")]);
		fireEvent.click(within(screen.getByRole("navigation")).getByRole("button", { name: "Market" }));
		expect(document.querySelector('[data-research-phase="result"]')).toBeInTheDocument();
		expect(within(now()).getByText("Machu finished the market check")).toBeInTheDocument();
	});

	test.each([
		["en", "Ready to launch", "Publish store with Petra", "Your store is live", "Rio published your demo store."],
		["ar", "جاهز للإطلاق", "انشر المتجر مع بترا", "متجرك متاح الآن", "نشر ريو متجرك التجريبي."],
	] as const)("Publish updates the Launch heading and main landmark in %s", (locale, ready, publish, live, body) => {
		render(<OnboardingDemo initialStage="launch" locale={locale} />);
		const main = screen.getByRole("main", { name: ready });
		expect(within(main).getByRole("heading", { level: 1, name: ready })).toBeInTheDocument();
		fireEvent.click(within(main).getByRole("button", { name: publish }));
		expect(main).toHaveAccessibleName(live);
		expect(within(main).getByRole("heading", { level: 1, name: live })).toBeVisible();
		expect(main).toHaveTextContent(body);
	});

	test("Start over clears the brief, the findings and the conversation", () => {
		render(<OnboardingDemo initialStage="launch" />);
		fireEvent.click(screen.getByRole("button", { name: "What happens after launch?" }));
		fireEvent.click(screen.getByRole("button", { name: "Publish store with Petra" }));
		expect(screen.getByRole("heading", { level: 1, name: "Your store is live" })).toBeVisible();
		expect(within(now()).getByText("Rio published your store")).toBeInTheDocument();
		expect(screen.getByRole("log").textContent?.endsWith(PETRA_BAR_COPY.en.intro.published)).toBe(true);
		fireEvent.click(screen.getByRole("button", { name: "Start over" }));
		expect(within(now()).getByText("0 of 3 answers")).toBeInTheDocument();
		expect(within(screen.getByRole("log")).queryByText("What happens after launch?")).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Late-night smash burgers" }));
		fireEvent.click(screen.getByRole("button", { name: "Olaya District · open till 3 am" }));
		fireEvent.click(screen.getByRole("button", { name: "Mid-range (SAR 32–36)" }));
		fireEvent.click(screen.getByRole("button", { name: "Start market research" }));
		// Reduced motion opens the report at once; the rail shows the finished search.
		expect(document.querySelector('[data-research-phase="result"]')).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Conversation" })).toHaveAttribute("aria-expanded", "false");
	});
});
