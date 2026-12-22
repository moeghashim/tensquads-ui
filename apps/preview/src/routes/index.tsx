import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import tokens from "../../../../design/tokens.json";
import pkg from "../../../../package.json";
import { catalogGroups, openUIComponents } from "../catalog";
import { HomeBrowse } from "../components/home-browse";
import { HomeInstallBar } from "../components/home-install-bar";
import { HomeStage } from "../components/home-stage";
import { HomeWall } from "../components/home-wall";
import { StreamDemo } from "../components/stream-demo";
import { siteCopy } from "../copy";
import { formatNumber, homeCopy } from "../copy/home";
import { credits, creditsTitles } from "../credits";
import { installExample, revision } from "../get-started-examples";
import { getPreviewState, readerSearch } from "../state";
import "../styles/home.css";

export const Route = createFileRoute("/")({ component: HomePage });

const totalComponents = Object.values(catalogGroups).flat().length;
const openUICount = openUIComponents.size;

function HomePage() {
	const search = useRouterState({ select: (state) => readerSearch(state.location.search) });
	const { locale, direction, theme } = getPreviewState(search);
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
			<HomeStage locale={locale} theme={theme} search={search}>
				<div className="hx-foot">
					<HomeInstallBar
						code={installExample}
						copyLabel={copy.copy}
						copiedLabel={copy.copied}
						failedLabel={copy.copyFailed}
					/>
					<Link className="hx-foot__meta" to="/components" search={search}>
						{home.pillVersion(pkg.version, totalComponents)}
					</Link>
					{!revision && <p className="get-started-note">{copy.getStartedPage.fallback}</p>}
				</div>
			</HomeStage>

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
