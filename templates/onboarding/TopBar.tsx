"use client";

import { Badge, Squadmate } from "@tensquads/ui/react";
import type { AgentState, Locale } from "@tensquads/ui/schemas";
import { memo, type RefObject, useLayoutEffect, useRef } from "react";
import { COMMON_COPY, ONBOARDING_STAGES, type OnboardingStageId } from "./data/onboarding-data";

// Signal brand mark from design/logo/logo.svg; ring adapts via currentColor
function SignalBrandMark({ size = 20 }: { readonly size?: number }) {
	return (
		<svg className="ob-brand-mark" width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true">
			<g transform="matrix(1 0 -0.176327 1 11 0)">
				<circle cx="36.5" cy="23.5" r="9.5" className="ob-brand-mark__accent" />
				<path
					d="M18 56 Q18 48 25 45 L39 39 Q47 36 47 44 V89 C47 98 41 104 32.5 104 C24 104 18 98 18 89 Z"
					className="ob-brand-mark__accent"
				/>
				<path
					d="M90 32 C106 32 115 43 115 59 V74 C115 93 103 104 85 104 C67 104 56 93 56 77 V64 C56 49 65 41 77 37 L87 33 Q89 32 90 32 Z M85 49 C78 49 74 54 74 61 V74 C74 82 78 87 85 87 C92 87 97 82 97 74 V61 C97 54 92 49 85 49 Z"
					fill="currentColor"
					fillRule="evenodd"
				/>
			</g>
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
					<SignalBrandMark size={20} />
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
