import { createFileRoute, Link, notFound, useRouterState } from "@tanstack/react-router";
import { Badge, Button, squadmateCharacterName } from "@tensquads/ui/react";
import { AGENT_ROLE_TO_SLUG } from "@tensquads/ui/schemas";
import type { CSSProperties } from "react";
import mascots from "../../../../design/mascots/mascots.json";
import tokens from "../../../../design/tokens.json";
import { llmsUrl } from "../components/design-reference";
import { DocsLayout } from "../components/docs-layout";
import {
	DocsArticleRail,
	DocsPageHeader,
	docsRailLabel,
	FoundationsSidebar,
	foundationsSidebarLabel,
} from "../components/docs-nav";
import type { DocsTocItem } from "../components/docs-rail";
import { MotionRecipes } from "../components/motion-recipes";
import { SquadmateStates } from "../components/squadmate-states";
import { siteCopy } from "../copy";
import { designAsset } from "../design-assets";
import { colourGroups, type DesignCopy, logoGroups, primitives, type Token, variable } from "../foundations";
import { mascotMotionCopy, mascotMotionPath } from "../mascot-motion-copy";
import { type FoundationName, foundationNames } from "../reference";
import { getPreviewState, type Locale, readerSearch } from "../state";

export const Route = createFileRoute("/foundations/$name")({
	loader: ({ params }) => {
		const name = foundationNames.find((name) => name === params.name);
		if (!name) throw notFound();
		return name;
	},
	component: FoundationPage,
});

function foundationToc(name: Exclude<FoundationName, "motion">, locale: Locale): DocsTocItem[] {
	const copy = siteCopy[locale].designSystem;
	switch (name) {
		case "colour":
			return [
				{ id: "themes", label: copy.themes, active: true },
				...colourGroups.map(({ id, label }) => ({ id, label: copy[label] })),
				{ id: "palette", label: copy.palette },
			];
		case "typography":
			return [
				{ id: "font-families", label: copy.fontFamilies, active: true },
				{ id: "styles", label: copy.styles },
			];
		case "spacing":
		case "radius":
		case "shadow":
			return [{ id: "tokens", label: copy.foundationsIndex[name].title, active: true }];
		case "logo":
			return logoGroups(copy).map(({ title }, index) => ({
				id: `logo-group-${index}`,
				label: title,
				active: index === 0,
			}));
		case "mascots":
			return [{ id: "squadmates", label: copy.foundationsIndex.mascots.title, active: true }];
	}
}

function foundationAgentCopy(name: Exclude<FoundationName, "motion">, locale: Locale, title: string) {
	if (name === "colour") {
		return {
			askLead:
				locale === "ar"
					? "انسخ هذا الأمر لوكيل البرمجة لاستخدام رموز الألوان الدلالية --ts-*."
					: "Paste this prompt into your coding agent to enforce semantic --ts-* colour tokens.",
			prompt:
				"Use only semantic --ts-* colour tokens from /foundations/colour (surfaces, ink, borders, status pairs). Never use raw colour literals or raw palette scales in UI.",
		};
	}
	return {
		askLead:
			locale === "ar"
				? `انسخ هذا الأمر لوكيل البرمجة لتطبيق قواعد ${title} من رموز --ts-*.`
				: `Paste this prompt into your coding agent to apply ${title.toLowerCase()} tokens from @tensquads/ui.`,
		prompt: `Use the ${name} tokens documented at /foundations/${name} (imported via @tensquads/ui/tokens.css) and follow DESIGN.md.`,
	};
}

function FoundationPage() {
	const name = Route.useLoaderData();
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale, direction } = getPreviewState(search);
	if (name === "motion") return <MotionRecipes locale={locale} direction={direction} search={search} />;
	const copy = siteCopy[locale].designSystem;
	const { title, lead } = copy.foundationsIndex[name];
	const toc = foundationToc(name, locale);
	const { askLead, prompt } = foundationAgentCopy(name, locale, title);

	return (
		<DocsLayout
			sidebarLabel={foundationsSidebarLabel(locale)}
			railLabel={docsRailLabel(locale)}
			mainClassName="docs-main"
			sidebar={<FoundationsSidebar locale={locale} search={search} active={name} />}
			rail={<DocsArticleRail locale={locale} toc={toc} askLead={askLead} prompt={prompt} />}
		>
			<DocsPageHeader
				locale={locale}
				breadcrumb={[{ label: copy.foundations, to: "/foundations", search }, { label: title }]}
				title={title}
				lead={lead}
				resourceHref={llmsUrl}
				actions={
					name === "mascots" ? (
						<Button variant="soft" size="sm" pill render={<Link to={mascotMotionPath} search={search} />}>
							{mascotMotionCopy[locale].title}
						</Button>
					) : undefined
				}
				toc={toc}
			/>
			<FoundationContent name={name} locale={locale} />
		</DocsLayout>
	);
}

function FoundationContent({ name, locale }: { name: Exclude<FoundationName, "motion">; locale: Locale }) {
	const copy = siteCopy[locale].designSystem;
	switch (name) {
		case "colour":
			return <ColourPage locale={locale} />;
		case "typography":
			return <Typography copy={copy} />;
		case "spacing":
			return (
				<section id="tokens">
					<TokenTable tokens={tokens.spacing.tokens} specimen="spacing" locale={locale} />
				</section>
			);
		case "radius":
			return (
				<section id="tokens">
					<TokenTable tokens={tokens.radius.tokens} specimen="radius" locale={locale} />
				</section>
			);
		case "shadow":
			return (
				<section id="tokens">
					<TokenTable tokens={tokens.shadow.tokens} specimen="shadow" locale={locale} />
				</section>
			);
		case "logo":
			return <Logo copy={copy} />;
		case "mascots":
			return <Mascots locale={locale} />;
	}
}

function TokenTable({
	tokens: rows,
	locale,
	specimen,
}: {
	tokens: readonly Token[];
	locale: Locale;
	specimen?: "colour" | "spacing" | "radius" | "shadow";
}) {
	const { designSystem: copy, theme } = siteCopy[locale];
	const themed = rows.some(({ value }) => typeof value !== "string");
	return (
		<table className="foundation-table">
			<thead>
				<tr>
					<th scope="col">{copy.variable}</th>
					{themed ? (
						<>
							<th scope="col">{theme.light}</th>
							<th scope="col">{theme.dark}</th>
						</>
					) : (
						<th scope="col">{copy.value}</th>
					)}
					<th className="foundation-table__usage" scope="col">
						{locale === "ar" ? copy.sourceUsage : copy.usage}
					</th>
				</tr>
			</thead>
			<tbody>
				{rows.map(({ name, value, usage }) => {
					const sample = specimen && (
						<span
							className={`foundation-swatch foundation-swatch--${specimen}`}
							style={{ "--sample": `var(${variable(name)})` } as CSSProperties}
							aria-hidden="true"
						/>
					);
					return (
						<tr key={name}>
							<th scope="row">
								<code>{variable(name)}</code>
							</th>
							{themed ? (
								(["light", "dark"] as const).map((mode) => (
									<td key={mode}>
										<span className="foundation-value" data-theme={mode}>
											{sample}
											<code>{typeof value === "string" ? value : value[mode]}</code>
										</span>
									</td>
								))
							) : (
								<td>
									<span className="foundation-value">
										{sample}
										<code>{typeof value === "string" ? value : value.light}</code>
									</span>
								</td>
							)}
							<td className="foundation-table__usage" lang="en" dir="ltr">
								{usage}
							</td>
						</tr>
					);
				})}
			</tbody>
		</table>
	);
}

function ColourPage({ locale }: { locale: Locale }) {
	const { designSystem: copy, theme } = siteCopy[locale];
	return (
		<div className="foundation-sections">
			<section id="themes">
				<div className="sl-prose">
					<h2>{copy.themes}</h2>
					<p>{copy.themeLead}</p>
				</div>
				<div className="colour-modes">
					{(["light", "dark"] as const).map((mode) => (
						<div className="colour-mode" data-theme={mode} key={mode}>
							<small>{theme[mode]}</small>
							<div className="colour-mode__example">
								<div>
									<strong>{copy.summary}</strong>
									<Badge tone="success">{copy.ready}</Badge>
								</div>
								<span className="colour-mode__action">{copy.report}</span>
							</div>
						</div>
					))}
				</div>
			</section>
			{colourGroups.map(({ id, label, rows }) => (
				<section id={id} key={id}>
					<div className="sl-prose">
						<h2>{copy[label]}</h2>
					</div>
					<TokenTable tokens={rows} locale={locale} specimen="colour" />
				</section>
			))}
			<section id="palette">
				<div className="sl-prose">
					<h2>{copy.palette}</h2>
					<p>{copy.paletteLead}</p>
				</div>
				{Array.from(primitives, ([name, rows]) => (
					<details className="foundation-disclosure" key={name}>
						<summary>
							<code>{name}</code>
						</summary>
						<TokenTable tokens={rows} locale={locale} specimen="colour" />
					</details>
				))}
			</section>
		</div>
	);
}

function Typography({ copy }: { copy: DesignCopy }) {
	return (
		<div className="foundation-sections">
			<section id="font-families">
				<div className="sl-prose">
					<h2>{copy.fontFamilies}</h2>
				</div>
				<dl className="foundation-type">
					{Object.entries(tokens.type.families).map(([name, value]) => (
						<div key={name}>
							<dt>
								<code>{variable(`font-${name}`)}</code>
							</dt>
							<dd>
								<code>{value}</code>
							</dd>
						</div>
					))}
				</dl>
			</section>
			<section id="styles">
				<div className="sl-prose">
					<h2>{copy.styles}</h2>
				</div>
				{tokens.type.groups.map(({ name, styles }) => (
					<div key={name}>
						<h3 lang="en">{name}</h3>
						<dl className="foundation-type">
							{styles.map((style) => (
								<div key={style.name}>
									<dt>
										<code>{style.name}</code>
									</dt>
									<dd
										className="foundation-type__sample"
										style={{
											fontFamily: `var(${variable(`${style.name}-font-family`)})`,
											fontSize: style.fontSize,
											lineHeight: style.lineHeight,
											fontWeight: style.fontWeight,
											letterSpacing: style.letterSpacing,
										}}
									>
										{copy.typeSample}
									</dd>
									<dd className="foundation-type__values">
										<span>
											{copy.size} <code>{style.fontSize}</code>
										</span>
										<span>
											{copy.lineHeight} <code>{style.lineHeight}</code>
										</span>
										<span>
											{copy.weight} <code>{style.fontWeight}</code>
										</span>
										<span>
											{copy.tracking} <code>{style.letterSpacing}</code>
										</span>
									</dd>
								</div>
							))}
						</dl>
					</div>
				))}
			</section>
		</div>
	);
}

function isDarkLogoTile(file: string) {
	return file.includes("-dark") || file.includes("-mono-reversed");
}

function Logo({ copy }: { copy: DesignCopy }) {
	const groups = logoGroups(copy);
	return (
		<div className="foundation-sections">
			{groups.map(({ title, files }, index) => (
				<section id={`logo-group-${index}`} key={title}>
					<div className="sl-prose">
						<h2>{title}</h2>
					</div>
					<div className="foundation-assets">
						{files.map((file) => {
							const url = designAsset(`logo/${file}`);
							return (
								<figure key={file}>
									<div
										className="foundation-assets__image"
										data-theme={isDarkLogoTile(file) ? "dark" : "light"}
									>
										<img src={url} alt={title} />
									</div>
									<figcaption>
										<a href={`/design/logo/${file}`} download={file}>
											{copy.download} <bdi>{file}</bdi>
										</a>
									</figcaption>
								</figure>
							);
						})}
					</div>
				</section>
			))}
		</div>
	);
}

function Mascots({ locale }: { locale: Locale }) {
	const copy = siteCopy[locale].designSystem;
	return (
		<section id="squadmates" className="foundation-assets foundation-mascots">
			{mascots.map((mascot) => {
				const agent = AGENT_ROLE_TO_SLUG[mascot.id as keyof typeof AGENT_ROLE_TO_SLUG];
				const name = squadmateCharacterName(agent, locale);
				const portrait320 = designAsset(mascot.files.portraitWeb["320"]);
				const portrait640 = designAsset(mascot.files.portraitWeb["640"]);
				const { width, height } = mascot.files.portraitSize;
				return (
					<article className="foundation-mascot" key={mascot.id}>
						<img
							src={portrait640}
							srcSet={`${portrait320} 320w, ${portrait640} 640w`}
							sizes="160px"
							width={width}
							height={height}
							style={{ aspectRatio: `${width} / ${height}` }}
							alt=""
							loading="lazy"
							decoding="async"
						/>
						<div className="foundation-mascot__details">
							<div className="foundation-mascot__header">
								<h2>{name}</h2>
								<p lang="en" dir="ltr">
									{mascot.namedAfter}
								</p>
							</div>
							<dl className="foundation-mascot__palette" aria-label={copy.mascotPalette}>
								{Object.entries(mascot.palette).map(([name, value]) => (
									<div key={name}>
										<dt>
											<code>{name}</code>
										</dt>
										<dd>
											<span aria-hidden="true" style={{ backgroundColor: value }} />
											<code>{value}</code>
										</dd>
									</div>
								))}
							</dl>
						</div>
						<details className="foundation-disclosure">
							<summary>{copy.mascotStates}</summary>
							<SquadmateStates agent={agent} locale={locale} size={48} />
						</details>
					</article>
				);
			})}
		</section>
	);
}
