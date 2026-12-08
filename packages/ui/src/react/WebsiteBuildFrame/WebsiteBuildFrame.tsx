import {
	type ComponentProps,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	useId,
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
	frameLabel: string;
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
	locale?: Locale;
	labels?: Partial<WebsiteBuildFrameLabels>;
};

function defaultLabels(locale: Locale): WebsiteBuildFrameLabels {
	if (locale === "ar") {
		return {
			frameLabel: "معاينة بناء الموقع",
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
		frameLabel: "Website build preview",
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

function isNestedInteractive(target: EventTarget | null, currentTarget: EventTarget | null): boolean {
	if (!(target instanceof Element)) return false;
	const interactive = target.closest('a, button, input, select, textarea, summary, [role="button"], [role="link"]');
	return Boolean(interactive && interactive !== currentTarget);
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
	locale = "en",
	labels: labelOverrides,
	className,
	onKeyDown,
	...props
}: WebsiteBuildFrameProps) {
	const baseId = useId();
	const openerRef = useRef<HTMLElement | null>(null);
	const [localDevice, setLocalDevice] = useState<WebsiteBuildDevice>(defaultDevice);
	const [localFrameLocale, setLocalFrameLocale] = useState<Locale>(defaultFrameLocale ?? locale);
	const [localSelectedId, setLocalSelectedId] = useState<string | null>(defaultSelectedSectionId);

	const activeDevice = device ?? localDevice;
	const activeFrameLocale = frameLocale ?? localFrameLocale;
	const activeSelectedId = selectedSectionId !== undefined ? selectedSectionId : localSelectedId;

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

	const selectSection = (id: string | null) => {
		if (selectedSectionId === undefined) setLocalSelectedId(id);
		onSelectedSectionChange?.(id);
	};

	const toggleSection = (id: string, opener: HTMLElement | null) => {
		openerRef.current = opener;
		selectSection(activeSelectedId === id ? null : id);
	};

	const handleSectionClick = (id: string, event: MouseEvent<HTMLElement>) => {
		if (isNestedInteractive(event.target, event.currentTarget)) return;
		toggleSection(
			id,
			event.currentTarget.querySelector<HTMLButtonElement>('[data-slot="website-build-frame-section-trigger"]'),
		);
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(event);
		if (event.defaultPrevented) return;
		if (event.key === "Escape" && activeSelectedId !== null) {
			event.stopPropagation();
			selectSection(null);
			openerRef.current?.focus();
		}
	};

	const resolvedStatusLabel = statusLabel ?? (status === "ready" ? uiLabels.ready : uiLabels.building);
	const statusTone: BadgeTone = status === "ready" ? "success" : "info";

	return (
		<div
			role="group"
			aria-label={props["aria-labelledby"] ? undefined : uiLabels.frameLabel}
			{...props}
			onKeyDown={handleKeyDown}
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
											>
												<span
													className={`ts-wbf__step-icon ts-wbf__step-icon--${section.state}`}
													aria-hidden="true"
												>
													<StepIcon name={iconName} />
												</span>
												<span className="ts-wbf__step-body">
													<span className="ts-wbf__step-title">{section.stepLabel ?? section.title}</span>
													<span className="ts-wbf__step-tag">{section.tag}</span>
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
							className="ts-wbf__body"
							data-slot="website-build-frame-content"
							lang={activeFrameLocale}
							dir={frameDir}
						>
							{sections.map((section) => {
								const isSelected = activeSelectedId === section.id;
								const whyId = `${baseId}-why-${section.id}`;
								const isHero = section.variant === "hero";

								return (
									<article
										key={section.id}
										data-slot="website-build-frame-section"
										data-section-id={section.id}
										data-state={section.state}
										data-selected={isSelected ? "true" : "false"}
										className="ts-wbf__section"
										onClick={(event) => handleSectionClick(section.id, event)}
										onKeyDown={(event) => {
											if (event.target !== event.currentTarget) return;
											if (event.key === "Enter" || event.key === " ") {
												event.preventDefault();
												toggleSection(
													section.id,
													event.currentTarget.querySelector<HTMLButtonElement>(
														'[data-slot="website-build-frame-section-trigger"]',
													),
												);
											}
										}}
									>
										<div className="ts-wbf__section-head">
											<button
												type="button"
												data-slot="website-build-frame-section-trigger"
												aria-expanded={isSelected}
												aria-controls={whyId}
												className="ts-wbf__section-trigger"
												onClick={(event) => toggleSection(section.id, event.currentTarget)}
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
													) : null}
												</span>
												{section.state !== "queued" ? (
													<span
														className={
															isHero
																? "ts-wbf__section-title ts-wbf__section-title--hero"
																: "ts-wbf__section-title"
														}
													>
														{section.title}
													</span>
												) : (
													<span className="ts-motion-sr-text">
														{section.title} — {frameLabels.sectionStateQueued}
													</span>
												)}
											</button>
										</div>

										{section.state === "queued" ? (
											<div className="ts-wbf__skeleton-block" data-slot="website-build-frame-skeleton">
												<Skeleton variant="text" lines={2} width="65%" />
											</div>
										) : null}

										{section.state === "building" ? (
											<div className="ts-wbf__section-content ts-wbf__section-content--building">
												{section.body ? <div className="ts-wbf__section-body">{section.body}</div> : null}
												{section.children ? (
													<div className="ts-wbf__section-children">{section.children}</div>
												) : null}
												<div className="ts-wbf__skeleton-block" data-slot="website-build-frame-skeleton">
													<Skeleton variant="rect" height="4.5rem" />
												</div>
											</div>
										) : null}

										{section.state === "done" ? (
											<div className="ts-wbf__section-content">
												{section.body ? <div className="ts-wbf__section-body">{section.body}</div> : null}
												{section.children ? (
													<div className="ts-wbf__section-children">{section.children}</div>
												) : null}
											</div>
										) : null}

										{isSelected ? (
											<div id={whyId} data-slot="website-build-frame-why" className="ts-wbf__why">
												<div className="ts-wbf__why-head">
													<Squadmate agent={agent} state="done" size={24} locale={activeFrameLocale} />
													<span className="ts-wbf__why-title">
														{frameLabels.whyTitle(frameBuilderName)}
													</span>
												</div>
												<p className="ts-wbf__why-body">{section.why}</p>
											</div>
										) : null}
									</article>
								);
							})}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
