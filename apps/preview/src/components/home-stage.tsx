import { Link } from "@tanstack/react-router";
import {
	Button,
	SegmentedControl,
	SegmentedControlItem,
	SidebarAgent,
	SidebarBrand,
	SidebarItem,
	SidebarSection,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { homeCopy } from "../copy/home";
import { type StageView, stageCopy, stageSquad, stageViews } from "../copy/home-stage";
import type { Locale, Theme } from "../state";
import { cupIcon, Glyph, playIcon, stopIcon, viewIcons } from "./home-stage-icons";
import { PetraPanel } from "./home-stage-petra";
import { type StageActions, type StageState, type StageTheme, startState } from "./home-stage-state";
import { type TourStep, useTour } from "./home-stage-tour";
import { crossing } from "./home-stage-transition";
import { ChatEvidence, DashboardView, dishSizes, MenuView, stageDrinks, WebsiteView } from "./home-stage-views";
import "../styles/home-stage.css";

export function HomeStage({
	locale: pageLocale,
	theme: pageTheme,
	search,
	children,
}: {
	locale: Locale;
	theme: Theme;
	search: Record<string, unknown>;
	children: ReactNode;
}) {
	const [state, setState] = useState(startState);
	const latest = useRef(state);
	// Hold the old snapshot until React commits the new screen, even if rendering yields.
	const pending = useRef<(() => void) | null>(null);
	const finish = useCallback(() => {
		pending.current?.();
		pending.current = null;
	}, []);
	useLayoutEffect(() => finish, [finish]);
	useLayoutEffect(() => {
		const { view, locale, theme } = latest.current;
		if (state.view === view && state.locale === locale && state.theme === theme) finish();
	}, [state, finish]);

	const region = useRef<HTMLElement>(null);
	const screen = useRef<HTMLElement>(null);
	const [systemTheme, setSystemTheme] = useState<StageTheme>();
	const refocus = useRef(false);
	const pressedAction = useRef<(() => void) | null>(null);

	const locale = state.locale ?? pageLocale;
	const shownTheme = state.theme ?? (pageTheme === "system" ? systemTheme : pageTheme);
	const copy = stageCopy[locale];
	// The text around the screen stays in the language of the page.
	const page = stageCopy[pageLocale];
	const home = homeCopy[pageLocale];

	const update = (patch: Partial<StageState>) => {
		latest.current = { ...latest.current, ...patch };
		setState(latest.current);
	};
	/** A change of the starting point, the language or the theme crosses the screen. */
	const cross = (patch: Partial<StageState>) => {
		const before = latest.current;
		latest.current = { ...before, ...patch };
		const { view, locale: nextLocale, theme } = latest.current;
		if (view === before.view && nextLocale === before.locale && theme === before.theme) {
			setState(latest.current);
			return;
		}
		const direction = (latest.current.locale ?? pageLocale) === "ar" ? "rtl" : "ltr";
		crossing(screen.current, direction, (ready) => {
			finish();
			pending.current = ready;
			setState(latest.current);
		});
	};

	const tour = useTour(region, screen, (): readonly TourStep[] => {
		cross({ view: "dashboard", locale: null, theme: null });
		const otherLocale = pageLocale === "ar" ? "en" : "ar";
		const dark = (pageTheme === "system" ? systemTheme : pageTheme) === "dark";
		return [
			[1200, () => cross({ view: "chat" })],
			[3100, () => cross({ view: "menu" })],
			[5000, () => cross({ locale: otherLocale })],
			[6900, () => cross({ theme: dark ? "light" : "dark" })],
			[8800, () => cross({ view: "dashboard", locale: null, theme: null })],
		];
	});

	const toggle = tour.playing ? tour.stop : tour.play;
	const clearPress = () => {
		pressedAction.current = null;
	};

	const set = (patch: Partial<StageState>) => {
		tour.stop();
		cross(patch);
	};

	const actions: StageActions = {
		decideRefund: (refund) => update({ refund }),
		decidePrice: (price) => update({ price }),
		publish: (published) => update({ published }),
		sell: (index, onSale) => {
			const soldOut = latest.current.soldOut.filter((item) => item !== index);
			update({ soldOut: onSale ? soldOut : [...soldOut, index] });
		},
		setDraft: (draft) => {
			latest.current = { ...latest.current, draft };
			setState((current) => ({ ...current, draft }));
		},
		send: (message) => {
			const sent = [...latest.current.sent, message];
			if (latest.current.view === "chat") {
				update({ sent });
				return;
			}
			// The chat has its own panel: the field that the visitor wrote in gets the focus again.
			refocus.current = true;
			set({ view: "chat", sent });
		},
	};

	useEffect(() => {
		if (!refocus.current || state.view !== "chat") return;
		refocus.current = false;
		screen.current?.querySelector("textarea")?.focus({ preventScroll: true });
	}, [state.view]);

	useEffect(() => {
		const query = window.matchMedia("(prefers-color-scheme: dark)");
		const read = () => setSystemTheme(query.matches ? "dark" : "light");
		read();
		query.addEventListener("change", read);
		return () => query.removeEventListener("change", read);
	}, []);

	// The drinks load at low priority, after the first content, so that the menu never crosses in empty.
	useEffect(() => {
		const preload = () => {
			for (const drink of stageDrinks(pageLocale)) {
				const image = new Image();
				image.fetchPriority = "low";
				image.sizes = dishSizes;
				image.srcset = `${drink.photo.src320} 320w, ${drink.photo.src640} 640w`;
				image.src = drink.photo.src640;
			}
		};
		if (document.readyState === "complete") {
			preload();
			return;
		}
		window.addEventListener("load", preload, { once: true });
		return () => window.removeEventListener("load", preload);
	}, [pageLocale]);

	return (
		<section
			className="hx"
			ref={region}
			onKeyDownCapture={(event) => {
				const onToggle = (event.target as Element).closest("[data-hx-tour]");
				if (!onToggle || (event.key !== "Enter" && event.key !== " ")) {
					tour.stop();
				} else if (event.repeat) {
					event.preventDefault();
				} else {
					pressedAction.current = toggle;
				}
			}}
		>
			<div className="hx-hero">
				<div>
					<h1>{home.title}</h1>
					<p className="hx-hero__lead">{home.lead}</p>
				</div>
				<div className="hx-hero__ctas">
					<Button variant="solid" size="lg" pill render={<Link to="/components" search={search} />}>
						{home.ctaPrimary}
					</Button>
					<Button variant="outline" size="lg" pill render={<Link to="/get-started" search={search} />}>
						{home.ctaSecondary}
					</Button>
				</div>
			</div>
			<div className="hx-controls">
				<SegmentedControl
					className="hx-controls__views"
					aria-label={page.start}
					value={state.view}
					onValueChange={(value) => set({ view: value as StageView })}
				>
					{stageViews.map((id) => (
						<SegmentedControlItem key={id} value={id}>
							{page.views[id]}
						</SegmentedControlItem>
					))}
				</SegmentedControl>
				<SegmentedControl
					aria-label={page.language}
					value={locale}
					onValueChange={(value) => set({ locale: value as Locale })}
				>
					<SegmentedControlItem value="en" aria-label="English" lang="en">
						<span className="hx-long">English</span>
						<span className="hx-short">EN</span>
					</SegmentedControlItem>
					<SegmentedControlItem value="ar" aria-label="العربية" lang="ar">
						<span className="hx-long">العربية</span>
						<span className="hx-short">ع</span>
					</SegmentedControlItem>
				</SegmentedControl>
				<SegmentedControl
					aria-label={page.theme}
					value={shownTheme ?? ""}
					onValueChange={(value) => set({ theme: value as StageTheme })}
				>
					<SegmentedControlItem value="light">{page.light}</SegmentedControlItem>
					<SegmentedControlItem value="dark">{page.dark}</SegmentedControlItem>
				</SegmentedControl>
				<Button
					data-hx-tour=""
					className="hx-controls__tour"
					variant="ghost"
					size="sm"
					pill
					aria-label={tour.playing ? page.stop : page.play}
					onPointerDown={(event) => {
						if (event.isPrimary && event.button === 0) pressedAction.current = toggle;
					}}
					onPointerCancel={clearPress}
					onBlur={clearPress}
					onClick={() => {
						const action = pressedAction.current ?? toggle;
						clearPress();
						action();
					}}
				>
					<Glyph d={tour.playing ? stopIcon : playIcon} />
					<span className="hx-long">{tour.playing ? page.stop : page.play}</span>
				</Button>
			</div>
			<section className="hx-window" ref={screen} aria-label={page.screenLabel}>
				<div
					className="hx-screen"
					lang={locale}
					dir={locale === "ar" ? "rtl" : "ltr"}
					data-theme={state.theme ?? undefined}
					data-view={state.view}
				>
					{/* A part that changes its side gets a new node, so that no node is seen to jump. */}
					<div className="hx-rail" key={`rail-${locale}`}>
						<SidebarBrand icon={<Glyph d={cupIcon} />} title={copy.brand} subtitle={copy.brandSub} />
						<nav aria-label={copy.nav} className="hx-nav">
							{stageViews.map((id) => (
								<SidebarItem
									key={id}
									data-view={id}
									icon={<Glyph d={viewIcons[id]} />}
									active={id === state.view}
									onClick={() => set({ view: id })}
								>
									{copy.views[id]}
								</SidebarItem>
							))}
						</nav>
						<SidebarSection label={copy.squad}>
							{stageSquad.map((agent) => {
								const busy = state.view !== "chat" && copy.now[state.view].agent === agent;
								return (
									<SidebarAgent
										key={agent}
										locale={locale}
										agent={agent}
										state={busy ? "running" : "idle"}
										name={squadmateCharacterName(agent, locale)}
										roleLabel={copy.roles[agent]}
										status={busy ? "online" : "idle"}
									/>
								);
							})}
						</SidebarSection>
					</div>
					{state.view !== "chat" && (
						<div className="hx-work" key={`${state.view}-${locale}`}>
							{state.view === "dashboard" && <DashboardView locale={locale} state={state} actions={actions} />}
							{state.view === "website" && <WebsiteView locale={locale} />}
							{state.view === "menu" && <MenuView locale={locale} state={state} actions={actions} />}
						</div>
					)}
					<PetraPanel
						key={`${locale}-${state.view === "chat" ? "chat" : "side"}`}
						locale={locale}
						state={state}
						actions={actions}
					/>
					{state.view === "chat" && <ChatEvidence locale={locale} />}
				</div>
			</section>
			{children}
		</section>
	);
}
