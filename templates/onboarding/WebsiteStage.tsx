"use client";

import {
	Button,
	type WebsiteBuildDevice,
	WebsiteBuildFrame,
	type WebsiteBuildSection,
	type WebsiteBuildSectionState,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useEffect, useMemo, useState } from "react";
import { getMenu, type MenuKind } from "./data/menus.js";
import { COMMON_COPY, getPathDataset } from "./data/onboarding-data.js";
import { calculateUnitPrice } from "./menu/menu-logic.js";
import { OnboardingIcon } from "./onboarding-icons.js";
import { formatOnboardingSar, prefersReducedMotion, resolveWebsiteSections } from "./onboarding-logic.js";

export interface WebsiteStageProps {
	readonly path: MenuKind;
	readonly locale: Locale;
	readonly appliedGapIds: readonly string[];
	readonly onContinueToMenu: () => void;
	readonly onBackToResearch: () => void;
	readonly initialBuildStep?: number;
	readonly initialDevice?: WebsiteBuildDevice;
	readonly initialSelectedSectionId?: string | null;
}

const TOTAL_SECTIONS = 4;

function resolveSectionState(index: number, buildStep: number): WebsiteBuildSectionState {
	if (index < buildStep) return "done";
	if (index === buildStep) return "building";
	return "queued";
}

export function WebsiteStage({
	path,
	locale,
	appliedGapIds,
	onContinueToMenu,
	onBackToResearch,
	initialBuildStep,
	initialDevice = "desktop",
	initialSelectedSectionId = null,
}: WebsiteStageProps) {
	const dataset = getPathDataset(path);
	const copy = dataset.copy[locale];
	const common = COMMON_COPY[locale];

	const [buildStep, setBuildStep] = useState<number>(() => {
		if (typeof initialBuildStep === "number") return initialBuildStep;
		return prefersReducedMotion() ? TOTAL_SECTIONS : 2;
	});
	const [device, setDevice] = useState<WebsiteBuildDevice>(initialDevice);
	const [frameLocale, setFrameLocale] = useState<Locale>(locale);
	const [selectedSectionId, setSelectedSectionId] = useState<string | null>(initialSelectedSectionId);

	useEffect(() => {
		setFrameLocale(locale);
	}, [locale]);

	// Deterministic section-by-section assembly; skipped under reduced motion.
	useEffect(() => {
		if (typeof initialBuildStep === "number") return;
		if (prefersReducedMotion()) {
			setBuildStep(TOTAL_SECTIONS);
			return;
		}
		if (buildStep >= TOTAL_SECTIONS) return;
		const timer = window.setInterval(() => {
			setBuildStep((current) => {
				if (current >= TOTAL_SECTIONS) {
					window.clearInterval(timer);
					return TOTAL_SECTIONS;
				}
				return current + 1;
			});
		}, 450);
		return () => window.clearInterval(timer);
	}, [buildStep, initialBuildStep]);

	const isReady = buildStep >= TOTAL_SECTIONS;
	const resolvedSections = useMemo(
		() => resolveWebsiteSections(path, frameLocale, appliedGapIds),
		[path, frameLocale, appliedGapIds],
	);
	const previewMenu = useMemo(() => getMenu(path, frameLocale), [path, frameLocale]);

	const frameSections: WebsiteBuildSection[] = useMemo(
		() =>
			resolvedSections.map((section, index) => {
				const state = resolveSectionState(index, buildStep);
				const appliedCallouts =
					section.appliedInsights.length > 0 ? (
						<div key={`${section.id}-applied`} className="ob-site-applied-list">
							{section.appliedInsights.map((insight) => (
								<div key={insight.id} className="ob-site-applied" data-applied-gap={insight.id}>
									<OnboardingIcon name="check" size={12} />
									<span>{insight.highlight}</span>
								</div>
							))}
						</div>
					) : null;

				if (section.id === "hero") {
					return {
						id: section.id,
						tag: section.tag,
						tagTone: section.tagTone,
						title: section.headline,
						stepLabel: section.label,
						body: section.body,
						why: section.why,
						state,
						variant: "hero",
						children: (
							<>
								{appliedCallouts}
								{section.cta ? (
									<div className="ob-chips-row">
										<Button type="button" variant="solid" size="sm" onClick={onContinueToMenu}>
											{section.cta}
										</Button>
									</div>
								) : null}
							</>
						),
					};
				}

				if (section.id === "story") {
					return {
						id: section.id,
						tag: section.tag,
						tagTone: section.tagTone,
						title: section.headline,
						stepLabel: section.label,
						body: section.body,
						why: section.why,
						state,
						children: appliedCallouts,
					};
				}

				if (section.id === "menu") {
					const items = state === "done" ? previewMenu.items.slice(0, 4) : previewMenu.items.slice(0, 1);
					return {
						id: section.id,
						tag: section.tag,
						tagTone: section.tagTone,
						title: section.headline,
						stepLabel: section.label,
						why: section.why,
						state,
						children: (
							<>
								{appliedCallouts}
								<div className="ob-site-menu-mini">
									{items.map((item) => (
										<div key={item.id} className="ob-mini-dish">
											<img src={item.photo.src320} width={52} height={52} alt={item.name} loading="lazy" />
											<div>
												<div className="ob-mini-dish__name">{item.name}</div>
												<div className="ob-mini-dish__price">
													{formatOnboardingSar(
														calculateUnitPrice(previewMenu, item, item.defaults),
														frameLocale,
													)}
												</div>
											</div>
										</div>
									))}
								</div>
							</>
						),
					};
				}

				return {
					id: section.id,
					tag: section.tag,
					tagTone: section.tagTone,
					title: section.headline,
					stepLabel: section.label,
					why: section.why,
					state,
					children: (
						<div className="ob-site-location">
							{section.address ? <p className="ob-site-location__address">{section.address}</p> : null}
							{section.hours ? <p className="ob-site-location__line">{section.hours}</p> : null}
							{section.pickup ? <p className="ob-site-location__line">{section.pickup}</p> : null}
							{appliedCallouts}
						</div>
					),
				};
			}),
		[resolvedSections, buildStep, previewMenu, frameLocale, onContinueToMenu],
	);

	return (
		<div className="ob-website" data-website-status={isReady ? "ready" : "building"}>
			<div className="ob-page-head">
				<div>
					<h1 className="ob-page-title">{isReady ? copy.websiteDoneTitle : copy.websiteBuildingTitle}</h1>
					<p className="ob-page-sub">{isReady ? copy.websiteDoneSubtitle : copy.websiteBuildingSubtitle}</p>
				</div>
				<div className="ob-page-actions">
					<Button type="button" variant="outline" size="md" onClick={onBackToResearch}>
						{common.backToResearch}
					</Button>
					<Button type="button" variant="solid" size="md" onClick={onContinueToMenu}>
						{common.viewMenu}
					</Button>
				</div>
			</div>

			<WebsiteBuildFrame
				address={dataset.domain}
				status={isReady ? "ready" : "building"}
				agent="angkor"
				device={device}
				onDeviceChange={setDevice}
				frameLocale={frameLocale}
				onFrameLocaleChange={setFrameLocale}
				selectedSectionId={selectedSectionId}
				onSelectedSectionChange={setSelectedSectionId}
				sections={frameSections}
				locale={locale}
			/>
		</div>
	);
}
