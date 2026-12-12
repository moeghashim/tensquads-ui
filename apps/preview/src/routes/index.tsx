import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { Button } from "@tensquads/ui/react";
import tokens from "../../../../design/tokens.json";
import pkg from "../../../../package.json";
import { catalogGroups, openUIComponents } from "../catalog";
import { HomeBrowse } from "../components/home-browse";
import { HomeInstallBar } from "../components/home-install-bar";
import { HomeWall } from "../components/home-wall";
import { StreamDemo } from "../components/stream-demo";
import { siteCopy } from "../copy";
import { formatNumber, homeCopy } from "../copy/home";
import { credits, creditsTitles } from "../credits";
import { installExample, revision } from "../get-started-examples";
import { getPreviewState } from "../state";
import "../styles/home.css";

export const Route = createFileRoute("/")({ component: HomePage });

const totalComponents = Object.values(catalogGroups).flat().length;
const openUICount = openUIComponents.size;

function HomePage() {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale, direction } = getPreviewState(search);
	const copy = siteCopy[locale];
	const home = homeCopy[locale];

	const stats = [
		{ id: "components", value: formatNumber(totalComponents, locale), label: home.stats.components },
		{ id: "languages", value: formatNumber(Object.keys(siteCopy).length, locale), label: home.stats.languages },
		{ id: "themes", value: formatNumber(tokens.color.themes.length, locale), label: home.stats.themes },
		{ id: "openui", value: formatNumber(openUICount, locale), label: home.stats.openui },
	];

	return (
		<main className="home-page" data-layout="full" id="main">
			<section className="home-hero">
				<Link className="home-pill" to="/components" search={search}>
					<span className="home-pill__ver">
						<bdi dir="ltr">v{pkg.version}</bdi> {locale === "ar" ? "—" : "·"}{" "}
						{formatNumber(totalComponents, locale)} {locale === "ar" ? "مكوّنًا" : "components"}
					</span>
					<span className="home-pill__sep" aria-hidden="true" />
					<span className="home-pill__go">
						{home.pillLink}
						<span className="home-pill__arrow" aria-hidden="true">
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.8"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M5 12h14m-5-5 5 5-5 5" />
							</svg>
						</span>
					</span>
				</Link>

				<h1>{home.title}</h1>
				<p className="home-hero__lead">
					{home.leadBeforeBrand}
					<bdi>{home.leadBrand}</bdi>
					{home.leadAfterBrand}
				</p>

				<div className="home-hero__ctas">
					<Button variant="solid" size="lg" pill render={<Link to="/components" search={search} />}>
						{home.ctaPrimary}
					</Button>
					<Button variant="outline" size="lg" pill render={<Link to="/foundations" search={search} />}>
						{home.ctaSecondary}
					</Button>
				</div>

				<HomeInstallBar
					code={installExample}
					copyLabel={copy.copy}
					copiedLabel={copy.copied}
					failedLabel={copy.copyFailed}
				/>
				{!revision && <p className="get-started-note">{copy.getStartedPage.fallback}</p>}
			</section>

			<HomeWall locale={locale} search={search} />

			<section className="home-stats" aria-label={home.statsLabel}>
				{stats.map((stat) => (
					<div className="home-stat" key={stat.id}>
						<strong>{stat.value}</strong>
						<span>{stat.label}</span>
					</div>
				))}
			</section>

			<HomeBrowse locale={locale} direction={direction} search={search} />

			<StreamDemo locale={locale} key={locale} />

			<section id="credits" className="design-credits" aria-labelledby="credits-title">
				<h2 id="credits-title">{creditsTitles[locale]}</h2>
				<ul>
					{credits.map(({ name, url, ...description }) => (
						<li key={name}>
							<a href={url}>
								<bdi lang="en">{name}</bdi>
							</a>{" "}
							· {description[locale]}
						</li>
					))}
				</ul>
			</section>
		</main>
	);
}
