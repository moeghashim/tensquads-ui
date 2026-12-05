import {
	Button,
	Menu,
	MenuContent,
	MenuItem,
	MenuTrigger,
	SegmentedControl,
	SegmentedControlItem,
	Switch,
	SwitchThumb,
} from "@tensquads/ui/react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "../../../../packages/ui/src/icons/Icon";
import { ICON_PATHS } from "../../../../packages/ui/src/icons/icons";
import { animateLayout, stopLayoutMotion } from "../../../../packages/ui/src/react/internal/motion/layout";
import { RollingDigits } from "../../../../packages/ui/src/react/internal/motion/RollingDigits";
import { siteCopy } from "../copy";
import { motionTokenRows } from "../foundations";
import { motionCopy, type Recipe, recipeSpecs, recipes } from "../motion-copy";
import type { Locale, PreviewSearch } from "../state";
import { llmsUrl } from "./design-reference";
import { DocsLayout } from "./docs-layout";
import {
	DocsArticleRail,
	DocsPageHeader,
	docsRailLabel,
	FoundationsSidebar,
	foundationsSidebarLabel,
} from "./docs-nav";
import "../styles/motion-recipes.css";

const totals = [12480, 12960, 13105, 9870] as const;
const selections = ["orders", "returns", "payouts"] as const;
const agents = ["pisa", "kyoto", "rio", "zurich"] as const;
type Selection = (typeof selections)[number];
type Copy = (typeof motionCopy)[Locale];

function useSystemReducedMotion() {
	const [reduced, setReduced] = useState(false);
	useEffect(() => {
		const media = window.matchMedia("(prefers-reduced-motion: reduce)");
		const sync = () => setReduced(media.matches);
		sync();
		media.addEventListener("change", sync);
		return () => media.removeEventListener("change", sync);
	}, []);
	return reduced;
}

function useTemporaryState(duration: number) {
	const [active, setActive] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(null);
	useEffect(
		() => () => {
			if (timer.current !== null) clearTimeout(timer.current);
		},
		[],
	);
	return [
		active,
		() => {
			if (timer.current !== null) clearTimeout(timer.current);
			setActive(true);
			timer.current = setTimeout(() => setActive(false), duration);
		},
	] as const;
}

export function MotionRecipes({
	locale,
	direction,
	search = {},
}: {
	locale: Locale;
	direction: "ltr" | "rtl";
	search?: PreviewSearch;
}) {
	const copy = motionCopy[locale];
	const design = siteCopy[locale].designSystem;
	const toc = [
		{ id: "motion-tokens", label: locale === "ar" ? "رموز الحركة" : "Motion tokens", active: true },
		{ id: "motion-recipes", label: locale === "ar" ? "أنماط الحركة" : "Motion recipes" },
	];
	const askLead =
		locale === "ar"
			? "انسخ هذا الأمر لوكيل البرمجة لاستخدام رموز وأنماط الحركة مع دعم تقليل الحركة."
			: "Paste this prompt into your coding agent to use motion tokens and reduced-motion fallbacks.";
	const prompt =
		"Use the motion tokens and recipes from /foundations/motion and packages/ui/src/styles/motion.css. Replace movement with fades under prefers-reduced-motion.";
	const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const stage = useRef<HTMLDivElement>(null);
	const [reducePreview, setReducePreview] = useState(false);
	const systemReduced = useSystemReducedMotion();
	const reduced = systemReduced || reducePreview;
	const [pressed, playPress] = useTemporaryState(160);
	const [swapped, playSwap] = useTemporaryState(1100);
	const [resolving, playResolve] = useTemporaryState(700);
	const [resolvedOnce, setResolvedOnce] = useState(false);
	const [popup, setPopup] = useState(false);
	const [selection, setSelection] = useState<Selection>("orders");
	const [reversed, setReversed] = useState(false);
	const [mark, setMark] = useState(0);
	const [total, setTotal] = useState(0);
	const [reveal, setReveal] = useState(0);

	useEffect(() => {
		const scope = stage.current;
		return () => {
			if (scope) stopLayoutMotion(scope);
		};
	}, []);

	function layout(update: () => void) {
		if (stage.current) animateLayout(stage.current, update, reduced);
	}

	const nextSelection = (current: Selection) =>
		selections[(selections.indexOf(current) + 1) % selections.length] ?? "orders";
	const play: Record<Recipe, () => void> = {
		press: playPress,
		swap: playSwap,
		enter: () => setPopup((open) => !open),
		slide: () => layout(() => setSelection(nextSelection)),
		reorder: () => layout(() => setReversed((value) => !value)),
		draw: () => setMark((value) => value + 1),
		roll: () => setTotal((value) => (value + 1) % totals.length),
		reveal: () => setReveal((value) => value + 1),
		resolve: () => {
			setResolvedOnce(true);
			playResolve();
		},
	};

	function playAll() {
		layout(() => {
			setSelection(nextSelection);
			setReversed((value) => !value);
		});
		for (const recipe of recipes) {
			if (recipe !== "slide" && recipe !== "reorder") play[recipe]();
		}
	}

	const specimens: Record<Recipe, ReactNode> = {
		press: (
			<Button className="ts-motion-press" data-ts-pressed={pressed ? "" : undefined} onClick={playPress}>
				{copy.save}
			</Button>
		),
		swap: <IconSwap copy={copy} swapped={swapped} onPlay={playSwap} />,
		enter: (
			<Menu open={popup} onOpenChange={setPopup}>
				<MenuTrigger variant="soft">
					<Icon name="more" />
					{copy.actions}
				</MenuTrigger>
				<MenuContent
					className="ts-motion-popup motion-recipes__popup"
					align="start"
					data-ts-motion-reduced={reduced ? "" : undefined}
					dir={direction}
				>
					{copy.menu.map((label) => (
						<MenuItem key={label}>{label}</MenuItem>
					))}
				</MenuContent>
			</Menu>
		),
		slide: (
			<SegmentedControl
				className="motion-recipes__selection"
				aria-label={copy.r.slide[0]}
				value={selection}
				onValueChange={(value) => layout(() => setSelection(value as Selection))}
			>
				{selections.map((id, index) => (
					<SegmentedControlItem value={id} key={id}>
						{copy.tabs[index]}
						{selection === id && (
							<span aria-hidden="true" className="motion-recipes__indicator" data-ts-layout-key="selection" />
						)}
					</SegmentedControlItem>
				))}
			</SegmentedControl>
		),
		reorder: (
			<ol className="motion-recipes__rows">
				{(reversed ? [...agents].reverse() : agents).map((agent, index) => {
					const [name, role] = copy.rows[agents.indexOf(agent)] ?? [];
					return (
						<li key={agent} data-ts-layout-key={agent}>
							<b>{number.format(index + 1)}</b>
							<span>{name}</span>
							<span>{role}</span>
						</li>
					);
				})}
			</ol>
		),
		draw: (
			<div className="motion-recipes__result">
				<span key={mark} className="ts-motion-mark motion-recipes__mark" data-ts-play={mark ? "" : undefined}>
					<svg
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path data-ts-stroke="" pathLength="1" d={ICON_PATHS.check} />
					</svg>
				</span>
				<div>
					{copy.refund}
					<small>{copy.approved}</small>
				</div>
			</div>
		),
		roll: (
			<div className="motion-recipes__number">
				<RollingDigits value={number.format(totals[total] ?? totals[0])} />
				<small>{locale === "ar" ? "ر.س." : "SAR"}</small>
			</div>
		),
		reveal: <RevealChart key={reveal} copy={copy} number={number} replay={reveal > 0} />,
		resolve: (
			<div
				className="ts-motion-resolve motion-recipes__content"
				aria-busy={resolving}
				data-ts-resolving={resolving ? "" : undefined}
				data-ts-resolved={resolvedOnce && !resolving ? "" : undefined}
			>
				{[
					<strong key="order">
						{copy.order} <bdi dir="ltr">#1044</bdi>
					</strong>,
					copy.customer,
					<small key="meta">{copy.meta}</small>,
				].map((content, index) => (
					<div className="motion-recipes__content-row" key={["order", "customer", "meta"][index]}>
						<span aria-hidden="true" data-ts-skeleton="" />
						<span data-ts-content="" style={{ "--motion-order": index } as CSSProperties}>
							{content}
						</span>
					</div>
				))}
			</div>
		),
	};

	return (
		<DocsLayout
			sidebarLabel={foundationsSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main motion-recipes"
			sidebar={<FoundationsSidebar locale={locale} search={search} active="motion" />}
			rail={<DocsArticleRail locale={locale} toc={toc} askLead={askLead} prompt={prompt} />}
		>
			<DocsPageHeader
				locale={locale}
				breadcrumb={[{ label: design.foundations, to: "/foundations", search }, { label: copy.title }]}
				title={copy.title}
				lead={copy.lead}
				resourceHref={llmsUrl}
				toc={toc}
				actions={
					<div className="motion-recipes__controls">
						<span className="motion-recipes__preference">
							<span id="motion-reduced-label">{copy.reduced}</span>
							<Switch
								className="motion-recipes__switch"
								checked={reduced}
								disabled={systemReduced}
								aria-labelledby="motion-reduced-label"
								onCheckedChange={(checked) => {
									if (stage.current) stopLayoutMotion(stage.current, true);
									setReducePreview(checked);
								}}
							>
								<SwitchThumb />
							</Switch>
						</span>
						<Button onClick={playAll}>{copy.playAll}</Button>
					</div>
				}
			/>
			<div className="foundation-sections" data-ts-motion-reduced={reduced ? "" : undefined}>
				<section id="motion-tokens">
					<table
						className="foundation-table motion-recipes__tokens"
						aria-label={locale === "ar" ? "رموز الحركة" : "Motion tokens"}
					>
						<thead>
							<tr>
								<th scope="col">{copy.name}</th>
								<th scope="col">{copy.value}</th>
								<th scope="col">{copy.use}</th>
							</tr>
						</thead>
						<tbody>
							{motionTokenRows(locale).map(({ name, value, usage }) => (
								<tr key={name}>
									<th scope="row">
										<code>--ts-{name}</code>
									</th>
									<td>
										<code>{value}</code>
									</td>
									<td>{usage}</td>
								</tr>
							))}
						</tbody>
					</table>
				</section>
				<section id="motion-recipes">
					<div ref={stage} className="motion-recipes__grid">
						{recipes.map((recipe) => {
							const [title, description, fallback] = copy.r[recipe];
							return (
								<section className="motion-recipes__card" key={recipe} data-recipe={recipe}>
									<header className="motion-recipes__card-header">
										<div>
											<h2>{title}</h2>
											<p>{description}</p>
										</div>
										<Button variant="ghost" size="sm" onClick={play[recipe]} aria-label={copy.play(title)}>
											{copy.playLabel}
										</Button>
									</header>
									<div className="motion-recipes__stage">{specimens[recipe]}</div>
									<div className="motion-recipes__spec">
										{recipeSpecs[recipe].map((spec) => (
											<code key={spec}>{spec}</code>
										))}
									</div>
									<p className="motion-recipes__fallback">
										<strong>{copy.reducedLabel}</strong> · {fallback}
									</p>
								</section>
							);
						})}
					</div>
				</section>
			</div>
		</DocsLayout>
	);
}

function IconSwap({ copy, swapped, onPlay }: { copy: Copy; swapped: boolean; onPlay: () => void }) {
	const before = swapped ? "" : undefined;
	const after = swapped ? undefined : "";
	return (
		<div className="motion-recipes__swap">
			<Button variant="soft" onClick={onPlay} aria-label={swapped ? copy.copied : copy.copy}>
				<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
					<span data-ts-off={before}>
						<Icon name="copy" />
					</span>
					<span data-ts-off={after}>
						<Icon name="check" />
					</span>
				</span>
				<span className="ts-motion-swap" aria-hidden="true">
					<span data-ts-off={before}>{copy.copy}</span>
					<span data-ts-off={after}>{copy.copied}</span>
				</span>
			</Button>
			<Button onClick={onPlay} aria-busy={swapped}>
				<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
					<span data-ts-off={before}>
						<Icon name="check" />
					</span>
					<span className="ts-motion-loading motion-recipes__spinner" data-ts-off={after} />
				</span>
				{copy.save}
			</Button>
		</div>
	);
}

function RevealChart({ copy, number, replay }: { copy: Copy; number: Intl.NumberFormat; replay: boolean }) {
	const chart = useRef<HTMLUListElement>(null);
	const [state, setState] = useState(replay ? "visible" : "idle");
	useEffect(() => {
		const element = chart.current;
		if (replay || !element || typeof IntersectionObserver !== "function") return;
		setState("waiting");
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry?.isIntersecting) return;
			setState("visible");
			observer.disconnect();
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [replay]);
	return (
		<ul ref={chart} className="motion-recipes__chart" aria-label={copy.revenue}>
			{copy.bars.map(([day, amount], index) => (
				<li key={day}>
					<span
						className="ts-motion-reveal"
						data-ts-play={state === "visible" ? "" : undefined}
						data-ts-pending={state === "waiting" ? "" : undefined}
						style={{ "--motion-order": index, "--bar-size": `${amount}%` } as CSSProperties}
						aria-hidden="true"
					/>
					<span>
						{day}
						<span className="ts-motion-sr-text"> {number.format(amount)}</span>
					</span>
				</li>
			))}
		</ul>
	);
}
