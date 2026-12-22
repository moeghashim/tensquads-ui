import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Badge, Button, Card, DataTable, PageHeader, StatTile } from "@tensquads/ui/react";
import { useState } from "react";
import { SuperAdmin } from "../../../../templates/super-admin/SuperAdmin";
import { siteCopy } from "../copy";
import { adminViews } from "../dashboard-copy";
import { signal } from "../design-assets";
import arImages from "../fixtures/dashboard-images.fixture.ar.json";
import enImages from "../fixtures/dashboard-images.fixture.en.json";
import { getPreviewState, readerSearch } from "../state";
import { DemoPill, dashboardData, dashboardNumberLocale, demoCopy, Icon } from "./-dashboards.shared";

import "../../../../templates/app-shell/app-shell.css";
import "../../../../templates/dashboard/dashboard.css";
import "../../../../templates/list-detail/list-detail.css";
import "../../../../templates/super-admin/super-admin.css";

export const Route = createFileRoute("/dashboards/admin")({ component: AdminDashboard });

type ImageFixture = {
	id: string;
	name: string;
	nameAr: string;
	role: string;
	roleAr: string;
	path: string;
	version: string;
	updated: string;
	updatedAr: string;
	updatedAgeHours: number;
	lifecycle: string;
	deployed: number;
	latest: number;
	attention: boolean;
	bugs: {
		id: string;
		title: string;
		titleAr: string;
		severity: string;
		age: string;
		ageAr: string;
		accounts: number;
	}[];
	requests: { id: string; title: string; titleAr: string; status: string; inProgress: boolean }[];
};
const imagesByLocale: Record<"en" | "ar", ImageFixture[]> = {
	en: enImages,
	ar: arImages,
};

function AdminDashboard() {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale, direction } = getPreviewState(search);
	const copy = demoCopy[locale];
	const { format: numberText } = new Intl.NumberFormat(dashboardNumberLocale(locale));
	const destinationSearch = readerSearch(search);
	const view = adminViews.find((value) => value === search.view);
	const navigate = useNavigate();
	const go = (next: Record<string, unknown>) => void navigate({ to: ".", search: next as never });
	const data = dashboardData[locale];
	return (
		<div className="sl-demo-page dashboard-page" data-layout="full" dir={direction}>
			<section className="sl-demo-intro" aria-label={copy.adminTitle}>
				<div className="sl-demo-intro__copy">
					<h1>{copy.adminTitle}</h1>
					<details className="dashboard-notes">
						<summary>{copy.howItWorks}</summary>
						<p>{copy.adminLede}</p>
					</details>
				</div>
				<div className="sl-demo-intro__actions">
					<Button variant="soft" size="sm" pill render={<Link to="/dashboards/home" search={destinationSearch} />}>
						{copy.storeAction}
					</Button>
					<Button
						variant="outline"
						size="sm"
						pill
						render={<Link to="/templates/$name" params={{ name: "super-admin" }} search={destinationSearch} />}
					>
						{copy.adminTemplateAction}
					</Button>
					<Button variant="solid" size="sm" pill render={<Link to="/chat" search={destinationSearch} />}>
						{copy.chatAction}
					</Button>
				</div>
			</section>
			<div className="dashboard-window dashboard-window--admin">
				<SuperAdmin
					locale={locale}
					headingLevel={2}
					onLocaleChange={(next) => go({ ...search, locale: next, dir: undefined })}
					brandMark={
						<>
							<img src={signal.light} alt="" />
							<img className="theme-mark-dark" src={signal.dark} alt="" />
						</>
					}
					view={view}
					onViewChange={(next) => {
						if (next !== view) go({ ...search, view: next });
					}}
					views={[
						{
							id: "images",
							label: copy.imagesTitle,
							icon: <Icon name="image" />,
							count: numberText(data.attentionCount),
							content: (
								<div className="super-admin__page">
									<PageHeader
										headingLevel={2}
										title={copy.imagesTitle}
										subtitle={copy.imagesSubtitle}
										meta={
											<>
												<DemoPill locale={locale} />
												<Badge tone="danger">{data.imagesAttention}</Badge>
											</>
										}
									/>
									<ImageView locale={locale} />
								</div>
							),
						},
					]}
				/>
			</div>
		</div>
	);
}

function TemplateIcon({ id }: { id: string }) {
	const paths: Record<string, string> = {
		orders: "M4 5h16v14H4zM8 9h8M8 13h5M8 16h3",
		support: "M4 5h16v12H9l-5 3zM8 9h8M8 13h5",
		marketing: "M4 14V9l11-4v13L4 14zm11-4h4l2 3v3h-6m-8-2 1 5h4l-1-4",
		finance: "M4 7h16M6 4v3m12-3v3M5 7v13h14V7M8 11h8M8 15h5",
		inventory: "M4 7h16v13H4zM3 4h18M8 11h8M8 15h5",
		analytics: "M4 19V5m0 14h16M7 15l4-4 3 2 5-7",
		people: "M16 20v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m6-7a4 4 0 0 1 0 7",
	};
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={paths[id] ?? paths.orders} />
		</svg>
	);
}

function ImageView({ locale }: { locale: "en" | "ar" }) {
	const [selected, setSelected] = useState("orders");
	const [filter, setFilter] = useState("all");
	const c = demoCopy[locale];
	const copy = siteCopy[locale].adminDemo;
	const images = imagesByLocale[locale];
	const selectedImage = images.find((image) => image.id === selected) ?? images[0]!;
	const numberLocale = dashboardNumberLocale(locale);
	const { format: numberText } = new Intl.NumberFormat(numberLocale);
	const percent = new Intl.NumberFormat(numberLocale, { style: "percent" });
	const visibleImages = images.filter(
		(image) =>
			filter === "all" ||
			(filter === "attention" && image.attention) ||
			(filter === "bugs" && image.bugs.length > 0) ||
			(filter === "requests" && image.requests.length > 0),
	);
	const bugs = images.flatMap((image) => image.bugs);
	const requests = images.flatMap((image) => image.requests);
	const deployments = images.reduce((sum, image) => sum + image.deployed, 0);
	const behind = images.reduce((sum, image) => sum + image.deployed - image.latest, 0);
	const highBugs = bugs.filter((bug) => bug.severity === "High").length;
	const stats = [
		{
			label: copy.images,
			value: numberText(images.length),
			foot: copy.imagesFoot
				.replace("{stable}", numberText(images.filter((image) => image.lifecycle === "stable").length))
				.replace(
					"{preview}",
					numberText(images.filter((image) => image.lifecycle === "beta" || image.lifecycle === "draft").length),
				),
		},
		{
			label: copy.deployments,
			value: numberText(deployments),
			delta: { text: copy.deploymentsFoot.replace("{count}", numberText(behind)), tone: "negative" as const },
		},
		{
			label: copy.openBugs,
			value: numberText(bugs.length),
			delta: {
				text:
					locale === "ar" && highBugs === 2
						? copy.highBugsDual
						: copy.highBugs.replace("{count}", numberText(highBugs)),
				tone: "negative" as const,
			},
		},
		{
			label: copy.featuresRequested,
			value: numberText(requests.length),
			foot: copy.featuresFoot.replace(
				"{count}",
				numberText(requests.filter((request) => request.inProgress).length),
			),
		},
		{
			label: copy.updatedThisWeek,
			value: numberText(images.filter((image) => image.updatedAgeHours < 7 * 24).length),
			foot: copy.updatedFoot.replace("{count}", numberText(images.length)),
		},
	];
	return (
		<div>
			<div className="ts-stat-grid dashboard-stats dashboard-stats--images">
				{stats.map((stat) => (
					<StatTile key={stat.label} {...stat} />
				))}
			</div>
			<div className="dashboard-grid dashboard-grid--3-2 dashboard-image-layout">
				<Card
					title={copy.allImagesCount
						.replace("{visible}", numberText(visibleImages.length))
						.replace("{total}", numberText(images.length))}
					flush
				>
					<div className="dashboard-image-filters">
						{[
							["all", c.all],
							["attention", c.needsAttention],
							["bugs", c.withBugs],
							["requests", c.withRequests],
						].map(([value, label]) => (
							<Button
								key={value}
								size="sm"
								variant={filter === value ? "soft" : "ghost"}
								onClick={() => value && setFilter(value)}
							>
								{label}
							</Button>
						))}
					</div>
					<DataTable
						caption={c.allImages}
						selectedId={selected}
						onRowSelect={setSelected}
						columns={[
							{ key: "image", label: copy.imageName },
							{ key: "version", label: copy.imageVersion, mono: true },
							{ key: "updated", label: copy.lastUpdated },
							{ key: "deployed", label: copy.deployed, align: "end" },
							{ key: "bugs", label: copy.bugs, align: "end" },
						]}
						rows={visibleImages.map((image) => ({
							id: image.id,
							cells: {
								image: (
									<span
										className="dashboard-image-cell"
										style={{
											display: "inline-flex",
											alignItems: "center",
											gap: "var(--ts-space-2)",
											minInlineSize: 0,
										}}
									>
										<span
											className={`ts-data-table__tile ts-data-table__tile--${["support", "finance", "analytics"].includes(image.id) ? "success" : "primary"}`}
											style={{ inlineSize: "28px", blockSize: "28px", minInlineSize: "28px", padding: 0 }}
										>
											<TemplateIcon id={image.id} />
										</span>
										<span className="dashboard-image-copy">
											<strong>{locale === "ar" ? image.nameAr : image.name}</strong>
											<small
												dir="ltr"
												style={{
													display: "block",
													maxInlineSize: "11rem",
													fontFamily: "var(--ts-font-mono)",
													fontSize: "var(--ts-text-xs-font-size)",
													overflow: "hidden",
													textOverflow: "ellipsis",
													whiteSpace: "nowrap",
												}}
											>
												{image.path}
											</small>
										</span>
									</span>
								),
								version: image.version,
								updated: locale === "ar" ? image.updatedAr : image.updated,
								deployed: <span className="dashboard-numeric">{numberText(image.deployed)}</span>,
								bugs: (
									<span
										className={image.bugs.length ? "dashboard-danger dashboard-numeric" : "dashboard-numeric"}
									>
										{numberText(image.bugs.length)}
									</span>
								),
							},
						}))}
					/>
				</Card>
				<div className="dashboard-stack">
					<Card title={locale === "ar" ? selectedImage.nameAr : selectedImage.name}>
						<div className="dashboard-image-detail-head">
							<p>{locale === "ar" ? selectedImage.roleAr : selectedImage.role}</p>
							{selectedImage.attention && <Badge tone="danger">{copy.needsAttention}</Badge>}
						</div>
						<dl className="template-detail-rows">
							<dt>{copy.imageName}</dt>
							<dd dir="ltr">{selectedImage.path}</dd>
							<dt>{copy.imageVersion}</dt>
							<dd dir="ltr">{selectedImage.version}</dd>
							<dt>{copy.lastUpdated}</dt>
							<dd>{locale === "ar" ? selectedImage.updatedAr : selectedImage.updated}</dd>
							<dt>{copy.deployedTo}</dt>
							<dd className="dashboard-numeric">{numberText(selectedImage.deployed)}</dd>
							<dt>{copy.onLatest}</dt>
							<dd>
								{copy.onLatestCount
									.replace("{latest}", numberText(selectedImage.latest))
									.replace("{deployed}", numberText(selectedImage.deployed))
									.replace("{percent}", percent.format(selectedImage.latest / selectedImage.deployed))}
							</dd>
						</dl>
						<div className="dashboard-actions">
							<Button>{copy.rollOut}</Button>
							<Button variant="soft">{copy.viewChangelog}</Button>
						</div>
					</Card>
					<Card title={c.openBugs} count={numberText(selectedImage.bugs.length)}>
						{selectedImage.bugs.length ? (
							selectedImage.bugs.map((bug) => (
								<div
									className="dashboard-inset-row"
									key={bug.id}
									style={{
										display: "grid",
										gap: "var(--ts-space-2)",
										padding: "var(--ts-space-3)",
										border: "1px solid var(--ts-border-subtle)",
										borderRadius: "var(--ts-radius-lg)",
									}}
								>
									<div className="dashboard-inset-title">
										<Badge
											tone={
												bug.severity === "High"
													? "danger"
													: bug.severity === "Medium"
														? "warning"
														: "default"
											}
										>
											{locale === "ar"
												? ({ High: "عالية", Medium: "متوسطة", Low: "منخفضة" } as Record<string, string>)[
														bug.severity
													]
												: bug.severity}
										</Badge>
										<strong>{locale === "ar" ? bug.titleAr : bug.title}</strong>
									</div>
									<small>
										{copy.bugMeta
											.replace("{id}", bug.id)
											.replace("{age}", locale === "ar" ? bug.ageAr : bug.age)
											.replace("{accounts}", numberText(bug.accounts))}
									</small>
								</div>
							))
						) : (
							<p className="dashboard-empty-line">{copy.emptyBugs}</p>
						)}
					</Card>
					<Card title={c.featuresToAdd} count={numberText(selectedImage.requests.length)}>
						{selectedImage.requests.length ? (
							selectedImage.requests.map((request) => (
								<div
									className="dashboard-inset-row"
									key={request.id}
									style={{
										display: "grid",
										gap: "var(--ts-space-2)",
										padding: "var(--ts-space-3)",
										border: "1px solid var(--ts-border-subtle)",
										borderRadius: "var(--ts-radius-lg)",
									}}
								>
									<div className="dashboard-inset-title">
										<strong>{locale === "ar" ? request.titleAr : request.title}</strong>
										<Badge tone={request.status === "Planned" ? "success" : "default"}>
											{request.status === "Planned" ? copy.planned : copy.backlog}
										</Badge>
									</div>
								</div>
							))
						) : (
							<p className="dashboard-empty-line">{copy.emptyFeatures}</p>
						)}
					</Card>
				</div>
			</div>
		</div>
	);
}
