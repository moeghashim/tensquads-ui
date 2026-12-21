"use client";

import {
	Accordion,
	AccordionHeader,
	AccordionItem,
	AccordionPanel,
	AccordionTrigger,
	createAccordionController,
} from "@ui-sdk/react/accordion";
import {
	type ComponentProps,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	type Ref,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { ICON_PATHS, type IconName } from "../../icons/icons.js";
import type { AgentSlug, Locale } from "../../schemas/index.js";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { Card } from "../Card/Card.js";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../SegmentedControl/SegmentedControl.js";
import { Skeleton } from "../Skeleton/Skeleton.js";
import { Squadmate, squadmateCharacterName } from "../Squadmate/Squadmate.js";

export type WebsiteBuildDevice = "desktop" | "mobile";
export type WebsiteBuildStatus = "building" | "ready";
export type WebsiteBuildSectionState = "queued" | "building" | "done";
export type WebsiteBuildTagTone = "default" | "discovery" | "info" | "success" | "warning";

export type WebsiteBuildSection = {
	id: string;
	tag: string;
	tagTone?: WebsiteBuildTagTone;
	title: string;
	stepLabel?: string;
	body?: ReactNode;
	children?: ReactNode;
	why: string;
	state: WebsiteBuildSectionState;
	variant?: "hero" | "default";
};

export type WebsiteBuildFrameLabels = {
	addressLabel: string;
	deviceLabel: string;
	desktop: string;
	mobile: string;
	localeLabel: string;
	english: string;
	arabic: string;
	building: string;
	ready: string;
	buildStepsTitle: string;
	buildStepsListLabel: string;
	whyTitle: (builderName: string) => string;
	sectionStateQueued: string;
	sectionStateBuilding: string;
	sectionStateDone: string;
};

export type WebsiteBuildFrameProps = Omit<ComponentProps<"div">, "children"> & {
	address: string;
	sections: readonly WebsiteBuildSection[];
	status?: WebsiteBuildStatus;
	statusLabel?: string;
	agent?: AgentSlug;
	device?: WebsiteBuildDevice;
	defaultDevice?: WebsiteBuildDevice;
	onDeviceChange?: (device: WebsiteBuildDevice) => void;
	frameLocale?: Locale;
	defaultFrameLocale?: Locale;
	onFrameLocaleChange?: (locale: Locale) => void;
	selectedSectionId?: string | null;
	defaultSelectedSectionId?: string | null;
	onSelectedSectionChange?: (sectionId: string | null) => void;
	showSteps?: boolean;
	showControls?: boolean;
	followBuild?: boolean;
	locale?: Locale;
	labels?: Partial<WebsiteBuildFrameLabels>;
};

function defaultLabels(locale: Locale): WebsiteBuildFrameLabels {
	if (locale === "ar") {
		return {
			addressLabel: "عنوان الموقع",
			deviceLabel: "معاينة الجهاز",
			desktop: "سطح المكتب",
			mobile: "الجوال",
			localeLabel: "لغة الموقع",
			english: "English",
			arabic: "العربية",
			building: "قيد البناء",
			ready: "جاهز",
			buildStepsTitle: "خطوات البناء",
			buildStepsListLabel: "قائمة خطوات البناء",
			whyTitle: (name) => `لماذا بنى ${name} هذا القسم`,
			sectionStateQueued: "في الانتظار",
			sectionStateBuilding: "قيد البناء",
			sectionStateDone: "مكتمل",
		};
	}
	return {
		addressLabel: "Site address",
		deviceLabel: "Device preview",
		desktop: "Desktop",
		mobile: "Mobile",
		localeLabel: "Site language",
		english: "English",
		arabic: "العربية",
		building: "Building",
		ready: "Ready",
		buildStepsTitle: "Build steps",
		buildStepsListLabel: "Build steps",
		whyTitle: (name) => `Why ${name} built this`,
		sectionStateQueued: "Queued",
		sectionStateBuilding: "Building",
		sectionStateDone: "Done",
	};
}

function StepIcon({ name }: { name: IconName }) {
	return (
		<svg
			width={12}
			height={12}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.75}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={ICON_PATHS[name]} />
		</svg>
	);
}

function SectionTag({ tag, tone = "default" }: { tag: string; tone?: WebsiteBuildTagTone }) {
	if (tone === "discovery") {
		return (
			<span data-slot="website-build-frame-tag" data-tone="discovery" className="ts-wbf__tag ts-wbf__tag--discovery">
				{tag}
			</span>
		);
	}
	const badgeTone: BadgeTone = tone;
	return (
		<Badge tone={badgeTone} className="ts-wbf__tag">
			{tag}
		</Badge>
	);
}

const NESTED_INTERACTIVE_SELECTOR = [
	"a",
	"button",
	"input",
	"select",
	"textarea",
	"summary",
	'[role="button"]',
	'[role="link"]',
	'[role="switch"]',
	'[role="checkbox"]',
	'[role="radio"]',
	'[role="slider"]',
	'[role="spinbutton"]',
	'[role="textbox"]',
	'[role="combobox"]',
	'[role="menuitem"]',
	'[role="menuitemcheckbox"]',
	'[role="menuitemradio"]',
	'[role="tab"]',
	'[role="option"]',
	'[contenteditable]:not([contenteditable="false"])',
].join(", ");

function hasNonNegativeTabIndex(element: Element): boolean {
	const value = element.getAttribute("tabindex");
	if (value === null) return false;
	const trimmed = value.trim();
	if (!/^\+?\d+$/.test(trimmed)) return false;
	return Number.parseInt(trimmed, 10) >= 0;
}

function prefersReducedMotion(element: Element): boolean {
	if (element.closest("[data-ts-motion-reduced]")) return true;
	return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isScrollContainer(element: Element): boolean {
	const { overflowY } = window.getComputedStyle(element);
	return /(auto|scroll|overlay)/.test(overflowY) && element.scrollHeight > element.clientHeight;
}

function scrollPadding(element: Element): number {
	return Number.parseFloat(window.getComputedStyle(element).scrollPaddingBlockStart) || 0;
}

/**
 * Scrolls the nearest scroll container of `section` so that the section starts near its top. Like
 * `scrollIntoView`, it honours the section's `scroll-margin-block-start` and the container's
 * `scroll-padding-block-start`, but it moves only that one container.
 */
function scrollSectionToTop(section: HTMLElement) {
	const behavior: ScrollBehavior = prefersReducedMotion(section) ? "instant" : "smooth";
	const margin = Number.parseFloat(window.getComputedStyle(section).scrollMarginBlockStart) || 0;
	const sectionTop = section.getBoundingClientRect().top;
	let node = section.parentElement;
	while (node && node !== document.body && node !== document.documentElement) {
		if (isScrollContainer(node)) {
			if (typeof node.scrollTo !== "function") return;
			const offset = margin + scrollPadding(node);
			const top = node.scrollTop + sectionTop - node.getBoundingClientRect().top - offset;
			node.scrollTo({ top: Math.max(0, top), behavior });
			return;
		}
		node = node.parentElement;
	}
	if (typeof window.scrollTo !== "function") return;
	const offset = margin + scrollPadding(document.documentElement);
	window.scrollTo({ top: Math.max(0, window.scrollY + sectionTop - offset), behavior });
}

function isNestedInteractive(target: EventTarget | null, currentTarget: EventTarget | null): boolean {
	if (!(target instanceof Element)) return false;
	let node: Element | null = target;
	while (node && node !== currentTarget) {
		if (
			node.matches(NESTED_INTERACTIVE_SELECTOR) ||
			hasNonNegativeTabIndex(node) ||
			(node instanceof HTMLLabelElement && node.control !== null)
		) {
			return true;
		}
		node = node.parentElement;
	}
	return false;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
	if (typeof ref === "function") ref(value);
	else if (ref) (ref as { current: T | null }).current = value;
}

export function WebsiteBuildFrame({
	address,
	sections,
	status = "building",
	statusLabel,
	agent = "angkor",
	device,
	defaultDevice = "desktop",
	onDeviceChange,
	frameLocale,
	defaultFrameLocale,
	onFrameLocaleChange,
	selectedSectionId,
	defaultSelectedSectionId = null,
	onSelectedSectionChange,
	showSteps = true,
	showControls = true,
	followBuild = false,
	locale = "en",
	labels: labelOverrides,
	className,
	ref: hostRef,
	...props
}: WebsiteBuildFrameProps) {
	const openerRef = useRef<HTMLElement | null>(null);
	const rootRef = useRef<HTMLDivElement | null>(null);
	const previousStatesRef = useRef<Map<string, WebsiteBuildSectionState> | null>(null);
	const setRootRef = useCallback(
		(node: HTMLDivElement | null) => {
			rootRef.current = node;
			assignRef(hostRef, node);
		},
		[hostRef],
	);

	// Follow the build: when a section changes to `building` after mount, bring it near the top of
	// the nearest scroll container. Never on mount, never while focus is inside a section, never moving focus.
	useEffect(() => {
		const previous = previousStatesRef.current;
		previousStatesRef.current = new Map(sections.map((section) => [section.id, section.state]));
		if (!previous || !followBuild) return;
		const started = sections.find(
			(section) => section.state === "building" && previous.get(section.id) !== "building",
		);
		const root = rootRef.current;
		if (!started || !root) return;
		const active = root.ownerDocument.activeElement;
		if (active && root.contains(active) && active.closest('[data-slot="website-build-frame-section"]')) return;
		const target = Array.from(root.querySelectorAll<HTMLElement>('[data-slot="website-build-frame-section"]')).find(
			(element) => element.dataset.sectionId === started.id,
		);
		if (target) scrollSectionToTop(target);
	}, [sections, followBuild]);
	const [accordion] = useState(() => createAccordionController<string>());
	const [localDevice, setLocalDevice] = useState<WebsiteBuildDevice>(defaultDevice);
	const [localFrameLocale, setLocalFrameLocale] = useState<Locale>(defaultFrameLocale ?? locale);
	const [localSelectedId, setLocalSelectedId] = useState<string | null>(defaultSelectedSectionId);

	const activeDevice = device ?? localDevice;
	const activeFrameLocale = frameLocale ?? localFrameLocale;
	const isControlledSelection = selectedSectionId !== undefined;
	const activeSelectedId = isControlledSelection ? selectedSectionId : localSelectedId;

	const accordionValue = useMemo(
		() => (isControlledSelection ? (selectedSectionId ? [selectedSectionId] : []) : undefined),
		[isControlledSelection, selectedSectionId],
	);
	const accordionDefaultValue = useMemo(
		() => (!isControlledSelection && defaultSelectedSectionId ? [defaultSelectedSectionId] : undefined),
		[isControlledSelection, defaultSelectedSectionId],
	);

	const uiLabels: WebsiteBuildFrameLabels = { ...defaultLabels(locale), ...labelOverrides };
	const frameLabels: WebsiteBuildFrameLabels = { ...defaultLabels(activeFrameLocale), ...labelOverrides };
	const builderName = squadmateCharacterName(agent, locale);
	const frameBuilderName = squadmateCharacterName(agent, activeFrameLocale);
	const frameDir = activeFrameLocale === "ar" ? "rtl" : "ltr";

	const handleDeviceChange = (next: string | null) => {
		if (next !== "desktop" && next !== "mobile") return;
		if (device === undefined) setLocalDevice(next);
		onDeviceChange?.(next);
	};

	const handleFrameLocaleChange = (next: string | null) => {
		if (next !== "en" && next !== "ar") return;
		if (frameLocale === undefined) setLocalFrameLocale(next);
		onFrameLocaleChange?.(next);
	};

	const handleAccordionValueChange = (nextValue: string[]) => {
		const nextId = nextValue[0] ?? null;
		if (!isControlledSelection) setLocalSelectedId(nextId);
		onSelectedSectionChange?.(nextId);
	};

	const toggleSection = (id: string, opener: HTMLElement | null) => {
		openerRef.current = opener;
		accordion.toggle(id);
	};

	const handleSectionClick = (id: string, event: MouseEvent<HTMLElement>) => {
		if (isNestedInteractive(event.target, event.currentTarget)) return;
		toggleSection(id, event.currentTarget.querySelector<HTMLButtonElement>('[data-slot="accordion-trigger"]'));
	};

	const handleEscape = (event: KeyboardEvent<HTMLElement>, fallbackFocus?: HTMLElement | null) => {
		if (event.key === "Escape" && activeSelectedId !== null) {
			event.stopPropagation();
			accordion.closeAll();
			(openerRef.current ?? fallbackFocus)?.focus();
		}
	};

	const resolvedStatusLabel = statusLabel ?? (status === "ready" ? uiLabels.ready : uiLabels.building);
	const statusTone: BadgeTone = status === "ready" ? "success" : "info";

	return (
		<div
			{...props}
			ref={setRootRef}
			data-slot="website-build-frame"
			data-device={activeDevice}
			data-status={status}
			data-frame-locale={activeFrameLocale}
			className={["ts-wbf", className].filter(Boolean).join(" ")}
		>
			{showControls ? (
				<div className="ts-wbf__controls" data-slot="website-build-frame-controls">
					<SegmentedControl
						aria-label={uiLabels.deviceLabel}
						value={activeDevice}
						onValueChange={handleDeviceChange}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem value="desktop">{uiLabels.desktop}</SegmentedControlItem>
						<SegmentedControlItem value="mobile">{uiLabels.mobile}</SegmentedControlItem>
					</SegmentedControl>
					<SegmentedControl
						aria-label={uiLabels.localeLabel}
						value={activeFrameLocale}
						onValueChange={handleFrameLocaleChange}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem value="en">{uiLabels.english}</SegmentedControlItem>
						<SegmentedControlItem value="ar">{uiLabels.arabic}</SegmentedControlItem>
					</SegmentedControl>
				</div>
			) : null}

			<div className={["ts-wbf__layout", !showSteps && "ts-wbf__layout--solo"].filter(Boolean).join(" ")}>
				{showSteps ? (
					<div className="ts-wbf__rail" data-slot="website-build-frame-steps">
						<Card
							title={
								<span className="ts-wbf__builder">
									<Squadmate
										agent={agent}
										state={status === "ready" ? "done" : "running"}
										size={36}
										locale={locale}
										animated={status === "building"}
									/>
									<span className="ts-wbf__builder-text">
										<span className="ts-wbf__builder-name">{builderName}</span>
										<span className="ts-wbf__builder-sub">{uiLabels.buildStepsTitle}</span>
									</span>
								</span>
							}
						>
							<ul className="ts-wbf__step-list" aria-label={uiLabels.buildStepsListLabel}>
								{sections.map((section) => {
									const isSelected = activeSelectedId === section.id;
									const stepStateLabel =
										section.state === "done"
											? uiLabels.sectionStateDone
											: section.state === "building"
												? uiLabels.sectionStateBuilding
												: uiLabels.sectionStateQueued;
									const iconName: IconName =
										section.state === "done" ? "check" : section.state === "building" ? "clock" : "more";
									const stepTitle = section.stepLabel ?? section.title;
									const showStepTag = section.tag.trim() !== "" && stepTitle.trim() !== section.tag.trim();

									return (
										<li key={section.id} className="ts-wbf__step-item">
											<button
												type="button"
												data-slot="website-build-frame-step"
												data-state={section.state}
												aria-current={isSelected ? "true" : undefined}
												aria-expanded={isSelected}
												className="ts-wbf__step"
												onClick={(event) => toggleSection(section.id, event.currentTarget)}
												onKeyDown={(event) => handleEscape(event, event.currentTarget)}
											>
												<span
													className={`ts-wbf__step-icon ts-wbf__step-icon--${section.state}`}
													aria-hidden="true"
												>
													<StepIcon name={iconName} />
												</span>
												<span className="ts-wbf__step-body">
													<span className="ts-wbf__step-title">{stepTitle}</span>
													{showStepTag ? <span className="ts-wbf__step-tag">{section.tag}</span> : null}
												</span>
												<span className="ts-motion-sr-text">{stepStateLabel}</span>
											</button>
										</li>
									);
								})}
							</ul>
						</Card>
					</div>
				) : null}

				<div className="ts-wbf__stage">
					<div data-slot="website-build-frame-browser" data-device={activeDevice} className="ts-wbf__browser">
						<div className="ts-wbf__chrome" data-slot="website-build-frame-chrome">
							<div className="ts-wbf__dots" aria-hidden="true">
								<span />
								<span />
								<span />
							</div>
							<span className="ts-wbf__address" data-slot="website-build-frame-address">
								{address}
							</span>
							<Badge tone={statusTone}>{resolvedStatusLabel}</Badge>
						</div>

						<div
							className="ts-wbf__content"
							data-slot="website-build-frame-content"
							lang={activeFrameLocale}
							dir={frameDir}
						>
							<Accordion
								className="ts-wbf__body"
								aria-label={activeFrameLocale === "ar" ? "أقسام الموقع" : "Website sections"}
								controller={accordion}
								value={accordionValue}
								defaultValue={accordionDefaultValue}
								onValueChange={handleAccordionValueChange}
							>
								{sections.map((section) => {
									const isHero = section.variant === "hero";
									const isBuilt = section.state === "done";
									// Without host content there is nothing to lay out, so show placeholders of a default size.
									const showDefaultPlaceholders = !isBuilt && !section.body && !section.children;

									return (
										<AccordionItem key={section.id} value={section.id} className="ts-wbf__accordion-item">
											{(itemState) => (
												<article
													data-slot="website-build-frame-section"
													data-section-id={section.id}
													data-state={section.state}
													data-selected={itemState.open ? "true" : "false"}
													className="ts-wbf__section"
													onClick={(event) => handleSectionClick(section.id, event)}
													onKeyDown={(event) => {
														const trigger = event.currentTarget.querySelector<HTMLButtonElement>(
															'[data-slot="accordion-trigger"]',
														);
														handleEscape(event, trigger);
														if (event.target !== event.currentTarget) return;
														if (event.key === "Enter" || event.key === " ") {
															event.preventDefault();
															toggleSection(section.id, trigger);
														}
													}}
												>
													<AccordionHeader render={<div />} className="ts-wbf__section-head">
														<AccordionTrigger
															className="ts-wbf__section-trigger"
															onClick={(event) => {
																openerRef.current = event.currentTarget;
															}}
															onKeyDown={(event) => {
																if (event.key === "Enter" || event.key === " ") {
																	openerRef.current = event.currentTarget;
																}
																handleEscape(event, event.currentTarget);
															}}
														>
															<span className="ts-wbf__section-tags">
																<SectionTag tag={section.tag} tone={section.tagTone} />
																{section.state === "building" ? (
																	<span
																		className="ts-wbf__building-pill"
																		data-slot="website-build-frame-building"
																	>
																		<span className="ts-wbf__building-dot" aria-hidden="true" />
																		{frameLabels.sectionStateBuilding}
																	</span>
																) : (
																	// Keeps the label's space so the tag row wraps the same way in every state.
																	<span
																		className="ts-wbf__building-pill ts-wbf__building-pill--reserved"
																		aria-hidden="true"
																	>
																		<span className="ts-wbf__building-dot" />
																		{frameLabels.sectionStateBuilding}
																	</span>
																)}
															</span>
															{section.state === "queued" ? (
																<span className="ts-motion-sr-text">
																	{section.title} — {frameLabels.sectionStateQueued}
																</span>
															) : null}
															<span className="ts-wbf__slot ts-wbf__slot--title">
																<span
																	className={
																		isHero
																			? "ts-wbf__section-title ts-wbf__section-title--hero"
																			: "ts-wbf__section-title"
																	}
																	aria-hidden={section.state === "queued" ? true : undefined}
																>
																	{section.title}
																</span>
																{isBuilt ? null : (
																	<span
																		className="ts-wbf__slot-skeleton"
																		data-slot="website-build-frame-skeleton"
																		data-part="title"
																	>
																		<Skeleton variant="title" width="92%" height="60%" />
																	</span>
																)}
															</span>
														</AccordionTrigger>
													</AccordionHeader>

													<div
														className="ts-wbf__section-content"
														data-slot="website-build-frame-section-content"
														inert={isBuilt ? undefined : true}
													>
														{section.body ? (
															<div className="ts-wbf__slot ts-wbf__slot--body">
																<div className="ts-wbf__section-body">{section.body}</div>
																{isBuilt ? null : (
																	<div
																		className="ts-wbf__slot-skeleton"
																		data-slot="website-build-frame-skeleton"
																		data-part="body"
																	>
																		<Skeleton variant="text" lines={2} />
																	</div>
																)}
															</div>
														) : showDefaultPlaceholders ? (
															<div
																className="ts-wbf__skeleton-block"
																data-slot="website-build-frame-skeleton"
																data-part="body"
															>
																<Skeleton variant="text" lines={2} width="65%" />
															</div>
														) : null}
														{section.children ? (
															<div className="ts-wbf__slot ts-wbf__slot--children">
																<div className="ts-wbf__section-children">{section.children}</div>
																{isBuilt ? null : (
																	<div
																		className="ts-wbf__slot-skeleton"
																		data-slot="website-build-frame-skeleton"
																		data-part="children"
																	>
																		<Skeleton variant="rect" height="100%" />
																	</div>
																)}
															</div>
														) : showDefaultPlaceholders ? (
															<div
																className="ts-wbf__skeleton-block"
																data-slot="website-build-frame-skeleton"
																data-part="children"
															>
																<Skeleton variant="rect" height="4.5rem" />
															</div>
														) : null}
													</div>

													<AccordionPanel className="ts-wbf__why-panel">
														<div data-slot="website-build-frame-why" className="ts-wbf__why">
															<div className="ts-wbf__why-head">
																<Squadmate
																	agent={agent}
																	state="done"
																	size={24}
																	locale={activeFrameLocale}
																/>
																<span className="ts-wbf__why-title">
																	{frameLabels.whyTitle(frameBuilderName)}
																</span>
															</div>
															<p className="ts-wbf__why-body">{section.why}</p>
														</div>
													</AccordionPanel>
												</article>
											)}
										</AccordionItem>
									);
								})}
							</Accordion>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
