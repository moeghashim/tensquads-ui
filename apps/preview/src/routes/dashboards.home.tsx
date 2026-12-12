import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import {
	ApprovalCard,
	Badge,
	BarChart,
	Button,
	Card,
	ChatLauncher,
	PageHeader,
	Sidebar,
	SidebarAgent,
	SidebarBrand,
	SidebarSection,
	SidebarUser,
	StatTile,
} from "@tensquads/ui/react";
import type { PlatformApprovalRequest } from "@tensquads/ui/schemas";
import { useState } from "react";
import { useDashboardAgentTools } from "../../../../templates/dashboard/agent";
import { siteCopy } from "../copy";
import { storeHeader } from "../dashboard-copy";
import { getPreviewState } from "../state";
import { DashboardFrame, DemoPill, dashboardData, dashboardNumberLocale, demoCopy, Icon } from "./-dashboards.shared";

export const Route = createFileRoute("/dashboards/home")({ component: StoreDashboard });
const approvalFixtures = import.meta.glob<string>("../fixtures/dashboard-approvals.fixture.*.json", {
	eager: true,
	query: "?raw",
	import: "default",
});
const requestsByLocale = {
	en: JSON.parse(
		approvalFixtures["../fixtures/dashboard-approvals.fixture.en.json"] ?? "[]",
	) as PlatformApprovalRequest[],
	ar: JSON.parse(
		approvalFixtures["../fixtures/dashboard-approvals.fixture.ar.json"] ?? "[]",
	) as PlatformApprovalRequest[],
};
function StoreDashboard() {
	useDashboardAgentTools();
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale, direction } = getPreviewState(search);
	const ar = locale === "ar";
	const c = demoCopy[locale];
	const homeCopy = siteCopy[locale].dashboardHome;
	const numberLocale = dashboardNumberLocale(locale);
	const number = new Intl.NumberFormat(numberLocale);
	const currency = new Intl.NumberFormat(numberLocale, {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0,
	});
	const percent = new Intl.NumberFormat(numberLocale, { style: "percent", signDisplay: "always" });
	const pointDelta = number.format(-1);
	const statDeltas = [
		{ text: percent.format(0.12), tone: "positive" },
		{ text: percent.format(0.08), tone: "positive" },
		{ text: percent.format(0.04), tone: "positive" },
		{ text: `${pointDelta} ${ar ? "نقطة" : "pt"}`, tone: "negative" },
		// The last two tiles have no prior period; their foot line says what the number covers.
		null,
		null,
	] as const;
	const [pendingIds, setPendingIds] = useState(() => requestsByLocale[locale].map((request) => request.approvalId));
	const pending = requestsByLocale[locale].filter((request) => pendingIds.includes(request.approvalId));
	const [sent, setSent] = useState<string>();
	const agents = [
		{
			agent: "petra" as const,
			state: "running" as const,
			name: ar ? "بترا" : "Petra",
			roleLabel: ar ? "قائدة الفريق" : "Team lead",
			status: "online" as const,
			featured: true,
			meta: homeCopy.runsSquads,
		},
		{
			agent: "pisa" as const,
			state: "running" as const,
			name: ar ? "بيزا" : "Pisa",
			roleLabel: ar ? "الطلبات" : "Orders",
			status: "online" as const,
		},
		{
			agent: "kyoto" as const,
			state: "idle" as const,
			name: ar ? "كيوتو" : "Kyoto",
			roleLabel: ar ? "التسويق" : "Marketing",
			status: "online" as const,
		},
		{
			agent: "rio" as const,
			state: "running" as const,
			name: ar ? "ريو" : "Rio",
			roleLabel: ar ? "المخزون" : "Inventory",
			status: "online" as const,
		},
		{
			agent: "zurich" as const,
			state: "idle" as const,
			name: ar ? "زيورخ" : "Zurich",
			roleLabel: ar ? "الدعم" : "Support",
			status: "idle" as const,
		},
		{
			agent: "giza" as const,
			state: "running" as const,
			name: ar ? "الجيزة" : "Giza",
			roleLabel: ar ? "التحليلات" : "Analytics",
			status: "online" as const,
		},
	];
	const actionLabels = ar
		? { refund: "استرداد", send_reply: "إرسال رد", discount: "خصم" }
		: { refund: "Refund", send_reply: "Send a reply", discount: "Discount" };
	const ruleLabels = ar
		? { refund_limit: "حد الاسترداد", discount_limit: "حد الخصم" }
		: { refund_limit: "Refund limit", discount_limit: "Discount limit" };
	const chatSearch = { ...search };
	return (
		<main id="main" className="sl-demo-page dashboard-page" data-layout="full" dir={direction}>
			<header className="sl-demo-intro">
				<div className="sl-demo-intro__copy">
					<h1>{c.storeTitle}</h1>
					<p>{c.storeAgentNote}</p>
					<details className="dashboard-notes">
						<summary>{c.howItWorks}</summary>
						<p>{c.storeLede}</p>
						<p>{c.storeAccess}</p>
					</details>
				</div>
				<div className="sl-demo-intro__actions">
					<Button variant="soft" size="sm" pill render={<Link to="/dashboards/admin" search={search} />}>
						{c.adminAction}
					</Button>
					<Button
						variant="outline"
						size="sm"
						pill
						render={<Link to="/templates/$name" params={{ name: "dashboard" }} search={search} />}
					>
						{c.templateAction}
					</Button>
					<Button variant="solid" size="sm" pill render={<Link to="/chat" search={search} />}>
						{c.chatAction}
					</Button>
				</div>
			</header>
			<DashboardFrame>
				<Sidebar label={ar ? "تنقل المتجر" : "Store navigation"} mobileLabel={c.openNavigation}>
					<SidebarBrand
						icon={<Icon name="store" />}
						title={ar ? "متجر مو" : "Moe's store"}
						subtitle={c.workspace}
					/>
					<SidebarSection label={c.squad}>
						{agents.map((agent, index) => (
							<SidebarAgent key={agent.agent} {...agent} locale={locale} featured={index === 0} />
						))}
					</SidebarSection>
					<SidebarUser initials="MG" name="Moe Ghashim" userRole={ar ? "مالك المتجر" : "Store owner"} />
				</Sidebar>
				<section className="dashboard-panel dashboard-panel--home">
					<PageHeader
						headingLevel={2}
						title={storeHeader[locale].title}
						subtitle={storeHeader[locale].lead}
						meta={
							<>
								<span className="mission-pill">
									<Badge tone="success">{c.mission}</Badge>
									{ar ? "جعل العناية بالبشرة أبسط" : "Make skincare feel simple"}
								</span>
								<DemoPill locale={locale} />
								<Badge tone="success">{dashboardData[locale].ownerSquadsOnline}</Badge>
							</>
						}
					/>
					<div className="ts-stat-grid dashboard-stats">
						{dashboardData[locale].stats.home.map((stat, index) => (
							<StatTile
								key={stat.label}
								{...stat}
								delta={statDeltas[index]}
								foot={statDeltas[index] ? homeCopy.vsLastWeek : stat.foot}
							/>
						))}
					</div>
					<div className="dashboard-grid dashboard-grid--3-2">
						<Card title={c.revenueChartTitle} subtitle={c.lastFourteenDays}>
							<BarChart
								locale={locale}
								label={c.revenueChartTitle}
								points={dashboardData[locale].revenueChart}
								formatValue={(value) => currency.format(value)}
								keys={[
									{ key: "previous", label: c.previousWeek, tone: "subtle" },
									{ key: "current", label: c.thisWeek, tone: "strong" },
								]}
							/>
						</Card>
						<Card title={c.needsApproval} count={number.format(pending.length)}>
							<div className="approval-list">
								{pending.map((request) => (
									<ApprovalCard
										key={request.approvalId}
										request={request}
										locale={locale}
										squadmates={{ "support-bot": "petra", "pricing-bot": "rio", "inventory-bot": "kyoto" }}
										actionLabels={actionLabels}
										ruleLabels={ruleLabels}
										onDecision={(command) => {
											setSent(JSON.stringify(command, null, 2));
											setPendingIds((current) => current.filter((id) => id !== command.approvalId));
										}}
									/>
								))}
							</div>
							{sent && (
								<details className="sent-commands">
									<summary>{homeCopy.sentCommands}</summary>
									<pre>{sent}</pre>
								</details>
							)}
						</Card>
					</div>
				</section>
			</DashboardFrame>
			<ChatLauncher
				locale={locale}
				waiting={pending.length}
				label={ar ? "اسأل بيترا" : "Ask Petra"}
				onClick={() => {
					window.location.href = `/chat?${new URLSearchParams(chatSearch as Record<string, string>).toString()}`;
				}}
			/>
		</main>
	);
}
