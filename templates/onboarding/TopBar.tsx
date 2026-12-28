"use client";

import { Badge, Squadmate } from "@tensquads/ui/react";
import type { AgentState, Locale } from "@tensquads/ui/schemas";
import { memo, type RefObject, useLayoutEffect, useRef } from "react";
import { COMMON_COPY, ONBOARDING_STAGES, type OnboardingStageId } from "./data/onboarding-data";

// The doorway mark: the paths of design/logo/logo.svg and logo-dark.svg. The arch follows the text colour.
function BrandMark({ size = 20 }: { readonly size?: number }) {
	return (
		<svg className="ob-brand-mark" width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true">
			<path
				d="M14 114V62a50 50 0 0 1 100 0V114a4 4 0 0 1-4 4H88V66a24 24 0 0 0-48 0V118H18a4 4 0 0 1-4-4Z"
				fill="currentColor"
			/>
			<circle cx="64" cy="66" r="12.5" className="ob-brand-mark__accent" />
			<path d="M49.5 118V99a14.5 14.5 0 0 1 29 0V118Z" className="ob-brand-mark__accent" />
		</svg>
	);
}

/**
 * Places the one dark pill under the current stage button. CSS moves it from the old stage to the
 * new one. The first place is set before the pill shows, so it does not travel in.
 */
function useStagePill(navRef: RefObject<HTMLElement | null>, stage: OnboardingStageId) {
	useLayoutEffect(() => {
		const nav = navRef.current;
		if (!nav) return;
		const place = () => {
			const current = nav.querySelector<HTMLElement>(`button[data-stage="${stage}"]`);
			if (!current?.offsetWidth) return;
			const rtl = getComputedStyle(nav).direction === "rtl";
			// The pill sits at the inline start of the nav; the offset is physical and negative in RTL.
			const x = rtl ? current.offsetLeft + current.offsetWidth - nav.clientWidth : current.offsetLeft;
			nav.style.setProperty("--ob-pill-x", `${x}px`);
			nav.style.setProperty("--ob-pill-y", `${current.offsetTop}px`);
			nav.style.setProperty("--ob-pill-inline", `${current.offsetWidth}px`);
			nav.style.setProperty("--ob-pill-block", `${current.offsetHeight}px`);
			nav.setAttribute("data-pill", "");
		};
		// Only the first place is measured at once. A later one waits for the observer, which runs
		// after the layout of the new view, so a stage change does not force a second layout.
		if (!nav.hasAttribute("data-pill") || typeof ResizeObserver !== "function") place();
		if (typeof ResizeObserver !== "function") return;
		const observer = new ResizeObserver(place);
		observer.observe(nav);
		for (const button of nav.querySelectorAll("button")) observer.observe(button);
		return () => observer.disconnect();
	}, [navRef, stage]);
}

export interface TopBarProps {
	readonly locale: Locale;
	readonly stage: OnboardingStageId;
	readonly activeAgentState: AgentState;
	readonly onNavigate: (stage: OnboardingStageId) => void;
	readonly hidden: boolean;
}

/** The brand, the stage track and the demo badge. A research or build tick does not render it. */
export const TopBar = memo(function TopBar({ locale, stage, activeAgentState, onNavigate, hidden }: TopBarProps) {
	const common = COMMON_COPY[locale];
	const navRef = useRef<HTMLElement>(null);
	const activeIndex = ONBOARDING_STAGES.findIndex((item) => item.id === stage);
	useStagePill(navRef, stage);

	return (
		// biome-ignore lint/a11y/useAriaPropsSupportedByRole: This header is the document banner (it is not inside a sectioning element). The docs page shows it next to its own banner, so it needs a name.
		<header hidden={hidden} className="ob-topbar" aria-label={common.brand} data-onboarding-topbar>
			<div className="ob-topbar__start">
				<span className="ob-brand">
					<BrandMark size={20} />
					<span>{common.brand}</span>
				</span>
			</div>

			<nav ref={navRef} className="ob-stages" aria-label={locale === "ar" ? "مراحل الإعداد" : "Setup stages"}>
				<span className="ob-stage-pill" aria-hidden="true" />
				{ONBOARDING_STAGES.map((item, index) => (
					<button
						type="button"
						key={item.id}
						data-stage={item.id}
						aria-current={stage === item.id ? "step" : undefined}
						aria-label={item[locale].label}
						onClick={() => onNavigate(item.id)}
					>
						<span aria-hidden="true">
							<Squadmate
								agent={item.agent}
								size={24}
								state={index < activeIndex ? "done" : index === activeIndex ? activeAgentState : "idle"}
								locale={locale}
							/>
						</span>
						{item[locale].label}
					</button>
				))}
			</nav>
			<div className="ob-topbar__end">
				<Badge>{common.demoData}</Badge>
			</div>
		</header>
	);
});
