import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	AccessBar,
	ActivityFeed,
	AgentRun,
	AreaMap,
	AskBar,
	Avatar,
	AvatarStack,
	Badge,
	BarChart,
	Bars,
	BranchSwitcher,
	Breadcrumbs,
	BreadcrumbsItem,
	BreadcrumbsLink,
	BreadcrumbsList,
	BreadcrumbsPage,
	BreadcrumbsSeparator,
	BuildStatus,
	BulkGeneration,
	Button,
	Canvas,
	Card,
	Chat,
	ChatAssistantMessage,
	ChatReply,
	ChatUserMessage,
	Chip,
	Citation,
	CompetitorMap,
	DataTable,
	Distribution,
	Feedback,
	Field,
	FieldControl,
	FieldLabel,
	Form,
	GenerationQueue,
	HoursGrid,
	InlineEdit,
	Input,
	InsightCard,
	Inspector,
	LineChart,
	LiveRuns,
	Node,
	OtpInput,
	OtpInputGroup,
	OtpInputSeparator,
	OtpInputSlot,
	OwnerMessageView,
	PageHeader,
	Palette,
	PasswordInput,
	PasswordInputControl,
	PasswordInputToggle,
	Progress,
	RecordTable,
	ReportCard,
	RunWaterfall,
	ScatterPlot,
	Sidebar,
	SidebarItem,
	SiteBuildMap,
	Skeleton,
	Squadmate,
	StatTile,
	Switch,
	SwitchThumb,
	TaskQueue,
	ThemeToggle,
	Timeline,
	TimelineConnector,
	TimelineItem,
	TimelineMarker,
	TimelineTime,
	TimelineTitle,
	Toolbar,
	WebsiteBuildFrame,
} from "@tensquads/ui/react";
import type { WorkflowGraph } from "@tensquads/ui/schemas";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sampleReport } from "../../../../templates/competitor-report/data";
import type { ComponentName } from "../catalog";
import { siteCopy } from "../copy";
import type { Direction, Locale } from "../state";

import { useCardPlay } from "./catalog-play";
import { lineChartCopy } from "./line-chart-preview";
import { MiniMapExample } from "./workflow-examples";

const fixtures = import.meta.glob<string>("../../../../packages/ui/src/react/*/*.fixture.*.txt", {
	eager: true,
	query: "?raw",
	import: "default",
});

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** The width a specimen is laid out at before it is scaled to the stage. The default is 14rem. */
const specimenWidths: Partial<Record<ComponentName, string>> = {
	ActivityFeed: "24rem",
	ApprovalCard: "22rem",
	BarChart: "18rem",
	LineChart: "18rem",
	Breadcrumbs: "max-content",
	BulkGeneration: "24rem",
	Citation: "max-content",
	CodeBlock: "20rem",
	CopyField: "22rem",
	GenerationQueue: "22rem",
	GoalCard: "24rem",
	HoursGrid: "18rem",
	LiveRuns: "24rem",
	MiniMap: "24rem",
	OtpInput: "max-content",
	Pagination: "max-content",
	Progress: "14rem",
	RecordTable: "22rem",
	ScatterPlot: "22rem",
	SearchActivity: "22.5rem",
	SiteBuildMap: "24rem",
	StageTrack: "24rem",
	StarterCards: "18rem",
	Tabs: "max-content",
	TaskQueue: "22rem",
	TimeInput: "18rem",
	VideoPlayer: "18rem",
	WebsiteBuildFrame: "24rem",
	WorkflowCard: "24rem",
};

/** A small specimen in a catalog card grows up to this much. Elsewhere it stays at its real size. */
const CARD_MAX_SCALE = 1.35;

/** A specimen of one or two small marks grows more, so it does not sit in an empty box. */
const cardMaxScales: Partial<Record<ComponentName, number>> = {
	Citation: 2,
	CopyButton: 2.4,
	Kbd: 3.2,
	RollingNumber: 1.7,
	StatusIcon: 1.7,
	ThemeToggle: 2.8,
};

/** A streamed preview shows less than its fixture, so it can be read, and names no real person. */
const cardSamples: Partial<Record<ComponentName, (stream: string) => string>> = {
	CodeBlock: (stream) =>
		stream
			.replace("verifyWebhook(body, header, secret)", "verify(body, sig)")
			.replace("verify-webhook.ts", "verify.ts"),
	CopyField: (stream) => stream.replace("/v1/webhooks/orders", "/v1"),
	GoalCard: (stream) =>
		stream
			.replace(/\{"id": "s1"[^}]*\}, /, "")
			.replace("for Moe", "for the owner")
			.replace("on Moe to", "on the owner to")
			.replace("لمو", "للمالك")
			.replace("موافقة مو ", "موافقة المالك "),
};

// Both localized fixtures start on the first or second option.
const selectThirdOption = (stream: string) =>
	stream.replace(/(\["[^"]*", "[^"]*", )("[^"]*")(.*\], )"[^"]*"/, "$1$2$3$2");

/** What a streamed preview does when its card is active: the same stream with a new value. */
const playedStreams: Partial<Record<ComponentName, (stream: string) => string>> = {
	Accordion: (stream) => stream.replace('["delivery"]', '["refunds"]'),
	Checkbox: (stream) => stream.replace(", true, false", ", false, false"),
	Combobox: selectThirdOption,
	Pagination: (stream) => stream.replace(", 12, 3, ", ", 12, 4, "),
	Radio: (stream) => stream.replace(/(\["[^"]*", )("[^"]*")(.*\], )"[^"]*"/, "$1$2$3$2"),
	Rating: (stream) => stream.replace(", 4, 5, ", ", 5, 5, "),
	RollingNumber: (stream) => stream.replace("14820.5", "15096.75"),
	SegmentedControl: (stream) => stream.replace(/(\[("[^"]*").*\], )"[^"]*"\)/, "$1$2)"),
	Select: selectThirdOption,
	Slider: (stream) => stream.replace(", 500, ", ", 800, "),
	StageTrack: (stream) => stream.replace(/\)\s*$/, ', "running")'),
	Switch: (stream) => stream.replace(", true, false", ", false, false"),
	Tabs: (stream) => stream.replace('], "overview")', '], "fulfillment")'),
	Tree: (stream) => stream.replace('], "mugs")', '], "boards")'),
};

export function CatalogPreview({
	name,
	locale,
	direction,
}: {
	name: ComponentName;
	locale: Locale;
	direction: Direction;
}) {
	const stage = useRef<HTMLDivElement>(null);
	const specimen = useRef<HTMLDivElement>(null);
	const playing = useCardPlay(stage);

	useIsomorphicLayoutEffect(() => {
		const frame = stage.current;
		const content = specimen.current;
		if (!frame || !content) return;
		let cancelled = false;
		const scaleToStage = () => {
			if (cancelled) return;
			const availableWidth = frame.clientWidth - 24;
			const availableHeight = frame.clientHeight - 24;
			if (availableWidth <= 0 || availableHeight <= 0 || !content.offsetWidth || !content.offsetHeight) return;
			const maxScale = frame.closest("[data-play-card]") ? (cardMaxScales[name] ?? CARD_MAX_SCALE) : 1;
			const scale = Math.min(maxScale, availableWidth / content.offsetWidth, availableHeight / content.offsetHeight);
			content.style.setProperty("--specimen-scale", String(Math.max(0, scale)));
			content.dataset.scaled = "true";
		};
		const observer = new ResizeObserver(scaleToStage);
		observer.observe(frame);
		observer.observe(content);
		scaleToStage();
		document.fonts?.ready.then(scaleToStage);
		return () => {
			cancelled = true;
			observer.disconnect();
		};
	}, [name, locale, direction]);

	const specimenWidth = specimenWidths[name];

	return (
		<div
			className="component-card__stage"
			data-component={name}
			data-play={playing || undefined}
			inert
			aria-hidden="true"
			ref={stage}
		>
			<div
				className="component-card__specimen"
				ref={specimen}
				style={{ inlineSize: specimenWidth, maxInlineSize: specimenWidth }}
			>
				<Specimen key={`${name}-${locale}`} name={name} locale={locale} direction={direction} playing={playing} />
			</div>
		</div>
	);
}

function AccessBarSpecimen({ locale, playing }: { locale: "en" | "ar"; playing: boolean }) {
	const [endsAt] = useState(() => Date.now() + 3_600_000);
	return (
		<AccessBar
			locale={locale}
			store={locale === "ar" ? "مشوى المرفأ" : "Harbor Grill"}
			owner={locale === "ar" ? "دانيال رييس" : "Daniel Reyes"}
			mode={playing ? "edit" : "view"}
			endsAt={endsAt}
			onRequestChanges={() => {}}
			onLeave={() => {}}
		/>
	);
}

function Specimen({
	name,
	locale,
	direction,
	playing,
}: {
	name: ComponentName;
	locale: Locale;
	direction: Direction;
	playing: boolean;
}) {
	const copy = siteCopy[locale].designSystem;
	const fixture = fixtures[`../../../../packages/ui/src/react/${name}/${name}.fixture.${locale}.txt`] ?? null;
	switch (name) {
		case "AgentRun":
			return (
				<AgentRun
					agent="kyoto"
					title={locale === "ar" ? "إعداد تأكيد الشحن" : "Draft dispatch confirmation"}
					state="done"
					elapsed={locale === "ar" ? "٠٠:١١" : "00:11"}
					compact
					locale={locale}
					steps={[
						{
							id: "read",
							label: locale === "ar" ? "قراءة محادثة العميل" : "Read customer thread",
							status: "done",
						},
						{
							id: "receipt",
							label: locale === "ar" ? "تجهيز الإيصال" : "Prepare receipt",
							status: "done",
						},
					]}
					action={{ label: locale === "ar" ? "إرسال" : "Ship" }}
				/>
			);
		case "Avatar":
			return (
				<div className="catalog-sample-row">
					<Avatar initials={locale === "ar" ? "سك" : "SK"} presence="online" locale={locale} />
					<Avatar squadmate="petra" state="running" presence="online" locale={locale} />
				</div>
			);
		case "AvatarStack":
			return (
				<AvatarStack
					size="sm"
					locale={locale}
					overflow={2}
					items={[
						{ id: "sara", initials: locale === "ar" ? "سك" : "SK", presence: "online" },
						{ id: "petra", squadmate: "petra", state: "idle", presence: "online" },
						{ id: "pisa", squadmate: "pisa", state: "running", presence: "away" },
					]}
				/>
			);
		case "Breadcrumbs":
			return (
				<Breadcrumbs aria-label={locale === "ar" ? "مسار التنقل" : "Breadcrumb"}>
					<BreadcrumbsList>
						<BreadcrumbsItem>
							<BreadcrumbsLink render={<span />}>
								{locale === "ar" ? "مساحة عمل المتجر" : "Store workspace"}
							</BreadcrumbsLink>
						</BreadcrumbsItem>
						<BreadcrumbsSeparator />
						<BreadcrumbsItem>
							<BreadcrumbsLink render={<span />}>{locale === "ar" ? "الطلبات" : "Orders"}</BreadcrumbsLink>
						</BreadcrumbsItem>
						<BreadcrumbsSeparator />
						<BreadcrumbsItem>
							<BreadcrumbsPage>{locale === "ar" ? "#١٠٤٤" : "#1044"}</BreadcrumbsPage>
						</BreadcrumbsItem>
					</BreadcrumbsList>
				</Breadcrumbs>
			);
		case "Chip":
			return <Chip name="response_schema" icon="◇" render={<span />} />;
		case "Citation":
			return (
				<p className="catalog-citation">
					{locale === "ar" ? "وصل كوبان مكسورين. " : "Two mugs arrived broken. "}
					<Citation index={1} title={locale === "ar" ? "ملاحظة الإرجاع" : "Return note"} locale={locale} />
				</p>
			);
		case "Progress":
			return (
				<Progress value={playing ? 100 : 60} locale={locale} label={locale === "ar" ? "تجهيز الشحن" : "Dispatch"} />
			);
		case "Skeleton":
			return (
				<div style={{ display: "grid", gap: "var(--ts-space-2)", inlineSize: "14rem" }}>
					<div style={{ display: "flex", alignItems: "center", gap: "var(--ts-space-2-5)" }}>
						<Skeleton variant="circle" />
						<div style={{ flex: 1, minInlineSize: 0, display: "grid", gap: "var(--ts-space-1-5)" }}>
							<Skeleton variant="title" />
							<Skeleton variant="text" width="84%" />
						</div>
					</div>
					<Skeleton variant="text" lines={2} />
				</div>
			);
		case "RunWaterfall":
			return (
				<RunWaterfall
					title={locale === "ar" ? "بحث سوق الرياض" : "Riyadh market research"}
					state="working"
					scale={25}
					ticks={[0, 10, 25]}
					now={17.5}
					locale={locale}
					steps={[
						{
							id: "plan",
							agent: "petra",
							title: locale === "ar" ? "تخطيط النطاق" : "Plan scope",
							start: 0,
							duration: 4,
							status: "done",
						},
						{
							id: "draft",
							agent: "kyoto",
							title: locale === "ar" ? "خطة الإطلاق" : "Launch plan",
							start: 10,
							duration: 7.5,
							status: "running",
						},
					]}
				/>
			);
		case "Timeline":
			return (
				<Timeline aria-label={locale === "ar" ? "الخط الزمني" : "Timeline"}>
					<TimelineItem value="1" tone="success" status="complete">
						<TimelineMarker />
						<TimelineConnector />
						<TimelineTitle>{locale === "ar" ? "تأكيد الدفع" : "Payment verified"}</TimelineTitle>
						<TimelineTime>{locale === "ar" ? "٠٩:٤٢" : "09:42"}</TimelineTime>
					</TimelineItem>
					<TimelineItem value="2" tone="info" status="current">
						<TimelineMarker />
						<TimelineConnector />
						<TimelineTitle>{locale === "ar" ? "إصدار البوليصة" : "Waybill"}</TimelineTitle>
						<TimelineTime>{locale === "ar" ? "٠٩:٤٣" : "09:43"}</TimelineTime>
					</TimelineItem>
				</Timeline>
			);
		case "Toast":
			return (
				<div data-slot="toast" className="ts-toast">
					<div className="ts-toast__copy">
						<strong data-slot="toast-title" className="ts-toast__title">
							{locale === "ar" ? "تم إرسال التأكيد" : "Confirmation shipped"}
						</strong>
						<p data-slot="toast-description" className="ts-toast__description">
							{locale === "ar" ? "أُرسل للطلب #١٠٤٤." : "Sent for order #1044."}
						</p>
					</div>
				</div>
			);
		case "Button":
			return (
				<div className="catalog-sample-row">
					<TensquadsRenderer stream={fixture} locale={locale} />
					<Button variant="soft">{copy.cancel}</Button>
				</div>
			);
		case "Badge":
			return (
				<div className="catalog-sample-row">
					<Badge tone="success">{copy.ready}</Badge>
					<Badge tone="info">{siteCopy[locale].checking}</Badge>
				</div>
			);
		case "BarChart": {
			const values = [9, 13, 11, 16, 14, 20];
			return (
				<div className="catalog-chart">
					<strong>{copy.revenue}</strong>
					<BarChart
						label={copy.revenue}
						locale={locale}
						points={copy.days.map((label, index) => ({ label, value: values[index] }))}
					/>
				</div>
			);
		}
		case "LineChart":
			return (
				<div className="catalog-chart">
					<strong>{copy.revenue}</strong>
					<LineChart
						label={copy.revenue}
						locale={locale}
						labels={copy.days}
						series={[
							{ key: "now", label: lineChartCopy[locale].thisMonth, values: [9, 13, 11, 16, 14, 20] },
							{ key: "before", label: lineChartCopy[locale].lastMonth, values: [8, 10, 12, 11, 13, 15] },
						]}
					/>
				</div>
			);
		case "Bars":
			return (
				<Bars
					caption={copy.orders}
					rows={[
						{ label: copy.store, display: locale === "ar" ? "٧٤٪" : "74%", value: 74 },
						{ label: copy.direct, display: locale === "ar" ? "٤٢٪" : "42%", value: 42 },
					]}
				/>
			);
		case "Card":
			return (
				<Card title={copy.revenue} subtitle={copy.thisWeek} count={locale === "ar" ? "٢" : "2"}>
					<strong>{locale === "ar" ? "١٬٢٨٤ ر.س." : "$1,284"}</strong>
				</Card>
			);
		case "Chat":
			return (
				<Chat className="catalog-chat">
					<ChatUserMessage>
						{locale === "ar" ? "كيف تبدو طلبات اليوم؟" : "How are today's orders looking?"}
					</ChatUserMessage>
					<div className="catalog-chat__turn">
						<Squadmate agent="petra" state="done" size={24} locale={locale} />
						<ChatAssistantMessage>
							{locale === "ar"
								? "ثلاثة طلبات جاهزة للشحن. ارتفعت المبيعات ١٢٪ هذا الأسبوع."
								: "Three orders are ready to ship. Sales are up 12% this week."}
						</ChatAssistantMessage>
					</div>
				</Chat>
			);
		case "ChatReply":
			return (
				<ChatReply
					reply={`**${copy.summary}**\n\n${copy.message}\n\n\`\`\`openui\nroot = Badge(${JSON.stringify(copy.ready)}, "success")\n\`\`\``}
					locale={locale}
				/>
			);
		case "CommandPalette":
			return (
				<div className="catalog-command">
					<Input aria-label={copy.commandPlaceholder} placeholder={copy.commandPlaceholder} />
					<span>{siteCopy[locale].nav.components}</span>
					<span>{copy.foundations}</span>
				</div>
			);
		case "DataTable":
			return (
				<DataTable
					caption={copy.company}
					columns={[
						{ key: "company", label: copy.company },
						{ key: "plan", label: copy.plan },
					]}
					rows={[
						{
							id: "store-workspace",
							cells: { company: locale === "ar" ? "مساحة المتجر" : "Store workspace", plan: copy.growth },
						},
						{
							id: "support-triage",
							cells: { company: locale === "ar" ? "فرز الدعم" : "Support triage", plan: copy.starter },
						},
					]}
				/>
			);
		case "AreaMap":
			return (
				<AreaMap
					locale={locale}
					radiusKm={2}
					source={null}
					spot={{ lat: 24.6935, lng: 46.685, label: locale === "ar" ? "موقعك" : "Your spot" }}
					renderDetails={null}
					places={[
						{ id: "griddle", number: 1, name: "Griddle & Co.", lat: 24.6953, lng: 46.68157 },
						{ id: "olaya", number: 2, name: "Olaya Smash House", lat: 24.69966, lng: 46.68644 },
						{ id: "stack", number: 3, name: "Stack & Bun", lat: 24.68826, lng: 46.67577 },
					]}
				/>
			);
		case "CompetitorMap":
			return (
				<CompetitorMap
					locale={locale}
					areaLabel={locale === "ar" ? "حي العليا" : "Olaya District"}
					radius={locale === "ar" ? "٢ كم" : "2 km"}
					spot={{ position: { x: 50, y: 50 }, label: locale === "ar" ? "موقعك المقترح" : "Your spot" }}
					renderDetails={null}
					places={[
						{
							id: "griddle",
							number: 1,
							name: locale === "ar" ? "غريدل آند كو" : "Griddle & Co.",
							position: { x: 35, y: 32 },
						},
						{
							id: "olaya-smash",
							number: 2,
							name: locale === "ar" ? "بيت سماش العليا" : "Olaya Smash House",
							position: { x: 64, y: 30 },
						},
						{
							id: "stack-bun",
							number: 3,
							name: locale === "ar" ? "ستاك آند بن" : "Stack & Bun",
							position: { x: 27, y: 62 },
						},
					]}
				/>
			);
		case "ScatterPlot":
			return (
				<ScatterPlot
					locale={locale}
					xLabel={locale === "ar" ? "السعر (ر.س.)" : "Price (SAR)"}
					yLabel={locale === "ar" ? "التقييم" : "Rating"}
					xDomain={[28, 52]}
					yDomain={[3.6, 5.0]}
					highlight={{ x: 34, y: 4.65, label: locale === "ar" ? "موقعك" : "Your spot" }}
					points={[
						{ id: "stack-bun", label: locale === "ar" ? "ستاك آند بن" : "Stack & Bun", x: 32, y: 4.2 },
						{
							id: "olaya-smash",
							label: locale === "ar" ? "بيت سماش العليا" : "Olaya Smash House",
							x: 38,
							y: 4.4,
						},
						{ id: "griddle", label: locale === "ar" ? "غريدل آند كو" : "Griddle & Co.", x: 41, y: 4.6 },
					]}
				/>
			);
		case "HoursGrid":
			return (
				<HoursGrid
					caption={locale === "ar" ? "ساعات العمل" : "Opening hours"}
					startHour={22}
					endHour={3}
					rows={[
						{
							id: "griddle",
							label: locale === "ar" ? "غريدل آند كو" : "Griddle & Co.",
							spans: [{ start: 22, end: 1 }],
						},
						{
							id: "your-spot",
							label: locale === "ar" ? "موقعك المقترح" : "Your spot",
							spans: [{ start: 22, end: 3 }],
						},
					]}
					highlightedRowId="your-spot"
					gap={{
						start: 1,
						end: 3,
						label: locale === "ar" ? "لا أحد مفتوح بعد ٠١:٠٠" : "0 open after 01:00",
					}}
					locale={locale}
				/>
			);
		case "InsightCard":
			return (
				<InsightCard
					title={locale === "ar" ? "لا برجر متأخر ضمن ٢ كم" : "No late-night burgers within 2 km"}
					finding={locale === "ar" ? "يغلق المنافسون بحلول ٠١:٠٠." : "Every competitor closes by 01:00."}
					metric={{
						value: locale === "ar" ? "٠١:٠٠ – ٠٣:٠٠" : "01:00 – 03:00",
						label: locale === "ar" ? "لا منافس مفتوح" : "0 open",
					}}
					squadmate="machu"
					actionLabel={locale === "ar" ? "استخدم هذا" : "Use this"}
					appliedLabel={locale === "ar" ? "مُعتمد" : "Used"}
					locale={locale}
				/>
			);
		case "RecordTable":
			return (
				<RecordTable
					aria-label={locale === "ar" ? "المنتجات" : "Products"}
					locale={locale}
					selectable={false}
					data={[
						{ id: "p1", name: locale === "ar" ? "عود كمبودي" : "Cambodian Oud", price: 890, status: "Live" },
						{ id: "p2", name: locale === "ar" ? "ورد طائفي" : "Taif Rose", price: 640, status: "Live" },
					]}
					getRowId={(r) => r.id}
					columns={[
						{
							id: "name",
							header: locale === "ar" ? "المنتج" : "Product",
							type: "text",
							width: 130,
							accessor: (r) => r.name,
						},
						{
							id: "price",
							header: locale === "ar" ? "السعر" : "Price",
							type: "currency",
							currency: "SAR",
							width: 100,
							accessor: (r) => r.price,
						},
					]}
				/>
			);
		case "Dialog":
			return (
				<div className="catalog-dialog">
					<strong className="ts-dialog__title" data-slot="dialog-title">
						{locale === "ar" ? "إيقاف القاعدة؟" : "Pause rule?"}
					</strong>
					<p className="ts-dialog__description" data-slot="dialog-description">
						{locale === "ar" ? "لن تُنفّذ بترا الاسترداد تلقائيًا." : "Petra will ask before issuing refunds."}
					</p>
					<div className="catalog-dialog__actions" data-slot="dialog-actions">
						<Button variant="soft" size="sm">
							{copy.cancel}
						</Button>
						<Button variant="solid" size="sm">
							{locale === "ar" ? "تأكيد" : "Confirm"}
						</Button>
					</div>
				</div>
			);
		case "Distribution":
			return (
				<Distribution
					label={copy.plan}
					locale={locale}
					parts={[
						{ label: copy.starter, value: 8 },
						{ label: copy.growth, value: 5 },
						{ label: copy.pro, value: 3 },
					]}
				/>
			);
		case "BranchSwitcher":
			return <BranchSwitcher value={playing ? 3 : 2} total={3} locale={locale} />;
		case "Feedback":
			return <Feedback value={playing ? "down" : "up"} locale={locale} />;
		case "Field":
			return (
				<Field name="workspace">
					<FieldLabel>{locale === "ar" ? "مساحة العمل" : "Workspace"}</FieldLabel>
					<FieldControl defaultValue={locale === "ar" ? "مساحة المتجر" : "Store workspace"} />
				</Field>
			);
		case "InlineEdit":
			return (
				<InlineEdit
					label={locale === "ar" ? "ملاحظة التغليف" : "Packing note"}
					defaultValue={locale === "ar" ? "تغليف كل كوب على حدة." : "Wrap mugs individually."}
					locale={locale}
				/>
			);
		case "Form":
			return (
				<Form aria-label={copy.projects}>
					<Input aria-label={copy.projects} defaultValue={locale === "ar" ? "مساحة المتجر" : "Store workspace"} />
					<div className="catalog-sample-row">
						<span>{siteCopy[locale].email}</span>
						<Switch aria-label={siteCopy[locale].email} defaultChecked>
							<SwitchThumb />
						</Switch>
					</div>
					<Button type="submit" size="sm">
						{copy.save}
					</Button>
				</Form>
			);
		case "Input":
			return (
				<Input
					aria-label={locale === "ar" ? "مساحة العمل" : "Workspace"}
					defaultValue={locale === "ar" ? "مساحة المتجر" : "Store workspace"}
				/>
			);
		case "Inspector":
			return (
				<Inspector
					title={copy.settings}
					description={copy.agent}
					locale={locale}
					fields={[
						{
							id: "schema",
							label: copy.schema,
							type: "chips",
							items: [{ id: "schema", label: "response_schema", icon: "schema" }],
						},
					]}
				/>
			);
		case "MiniMap":
			return <MiniMapExample locale={locale} direction={direction} specimen />;
		case "Canvas": {
			const graph: WorkflowGraph = {
				nodes: [
					{ id: "start", kind: "start", title: copy.start, position: { x: 12, y: 32 } },
					{ id: "review", kind: "agent", title: copy.review, position: { x: 242, y: 32 } },
				],
				edges: [{ id: "edge", from: "start", to: "review" }],
			};
			return (
				<Canvas
					graph={graph}
					label={copy.groups.workflow}
					locale={locale}
					dir={direction}
					defaultViewport={{ x: 0, y: 0, zoom: 0.5 }}
					grid
				/>
			);
		}
		case "Node":
			return <Node kind="agent" title={copy.review} meta={copy.agent} />;
		case "OtpInput":
			return (
				<OtpInput maxLength={6} defaultValue="482">
					<OtpInputGroup>
						<OtpInputSlot index={0} />
						<OtpInputSlot index={1} />
						<OtpInputSlot index={2} />
					</OtpInputGroup>
					<OtpInputSeparator />
					<OtpInputGroup>
						<OtpInputSlot index={3} />
						<OtpInputSlot index={4} />
						<OtpInputSlot index={5} />
					</OtpInputGroup>
				</OtpInput>
			);
		case "PasswordInput":
			return (
				<PasswordInput defaultValue="whsec_9a82f4e1c7b0">
					<PasswordInputControl aria-label={locale === "ar" ? "كلمة المرور" : "Password"} />
					<PasswordInputToggle aria-label={locale === "ar" ? "إظهار كلمة المرور" : "Show password"} />
				</PasswordInput>
			);
		case "OwnerMessageView":
			return (
				<OwnerMessageView
					locale={locale}
					messages={[
						{
							type: "status",
							seq: 1,
							at: "2026-11-19T12:00:00.000Z",
							taskId: "task-1042",
							bot: "pisa",
							attempt: 1,
							step: locale === "ar" ? "تجهيز ٦ طلبات للشحن" : "Packing 6 orders for dispatch",
							since: "2026-11-19T11:58:00.000Z",
						},
						{
							type: "result",
							seq: 2,
							at: "2026-11-19T12:01:00.000Z",
							taskId: "task-1042",
							summary:
								locale === "ar"
									? "أكملت بيزا تجهيز ٦ طلبات وأرسلت روابط التتبع."
									: "Pisa packed 6 orders and sent tracking links.",
							evidence: [
								locale === "ar" ? "٦ طلبات مشحونة · مساحة المتجر" : "6 orders dispatched · Store workspace",
							],
						},
					]}
					squadmates={{ pisa: "pisa" }}
				/>
			);
		case "PageHeader":
			return (
				<PageHeader
					headingLevel={2}
					title={copy.company}
					subtitle={copy.overview}
					actions={<Button size="sm">{copy.add}</Button>}
				/>
			);
		case "Palette":
			return (
				<Palette
					onInsert={() => undefined}
					label={copy.add}
					sections={[{ id: "core", label: copy.agent, items: [{ kind: "agent", label: copy.agent }] }]}
				/>
			);
		case "AccessBar":
			return <AccessBarSpecimen locale={locale} playing={playing} />;
		case "CompetitorReport":
			// The page is too large for a card. This is one of its parts, with the same sample.
			return (
				<InsightCard
					locale={locale}
					title={sampleReport(locale).actions[1]!.title}
					finding={sampleReport(locale).title}
					metric={sampleReport(locale).actions[1]!.metric}
				/>
			);
		case "ReportCard":
			return (
				<ReportCard
					locale={locale}
					title={sampleReport(locale).title}
					date={sampleReport(locale).checkedAt}
					onOpen={() => undefined}
				/>
			);
		case "AskBar":
			return (
				<AskBar
					floating={false}
					locale={locale}
					value={playing ? (locale === "ar" ? "من يفتح متأخرًا؟" : "Who is open late?") : ""}
					onSend={() => undefined}
				/>
			);
		case "Sidebar":
			return (
				<Sidebar label={copy.overview}>
					<SidebarItem icon="▦" active={!playing}>
						{copy.overview}
					</SidebarItem>
					<SidebarItem icon="◈" active={playing}>
						{copy.settings}
					</SidebarItem>
				</Sidebar>
			);
		case "StatTile":
			return (
				<StatTile
					label={copy.orders}
					value={locale === "ar" ? (playing ? "١٬٣٠٢" : "١٬٢٨٤") : playing ? "1,302" : "1,284"}
					delta={{ text: locale === "ar" ? "+١٢٪" : "+12%", tone: "positive" }}
					series={[3, 5, 4, 8, 6, 9, 7]}
				/>
			);
		case "ThemeToggle":
			return (
				<div className="catalog-sample-row">
					<ThemeToggle value={playing ? "dark" : "light"} locale={locale} />
					<ThemeToggle value={playing ? "light" : "dark"} locale={locale} />
				</div>
			);
		case "Toolbar":
			return (
				<Toolbar
					label={copy.groups.app}
					items={[
						{
							type: "toggle",
							id: "select",
							label: copy.select,
							icon: <span>↖</span>,
							pressed: !playing,
							onPressedChange: () => undefined,
						},
						{
							type: "toggle",
							id: "pan",
							label: copy.pan,
							icon: <span>✥</span>,
							pressed: playing,
							onPressedChange: () => undefined,
						},
					]}
				/>
			);
		case "Tooltip":
			return (
				<div className="catalog-tooltip">
					<span className="catalog-tooltip__bubble" data-slot="tooltip-content" data-open="">
						{locale === "ar" ? "إرسال إلى الفريق" : "Send to squad"}
						<span className="catalog-tooltip__arrow" data-slot="tooltip-arrow" data-side="top" />
					</span>
					<Button variant="soft" size="sm">
						{copy.review}
					</Button>
				</div>
			);
		case "LiveRuns":
			return (
				<LiveRuns
					locale={locale}
					runs={[
						{
							id: "r1",
							agent: "zurich",
							title: locale === "ar" ? "تسويات مدى" : "Mada settlements",
							state: "needs",
							mine: true,
						},
						{
							id: "r2",
							agent: "giza",
							title: locale === "ar" ? "مزامنة المخزون" : "Sync stock",
							state: "running",
							durationSeconds: 42,
							mine: true,
						},
					]}
				/>
			);
		case "GenerationQueue":
			return (
				<GenerationQueue
					title={locale === "ar" ? "طابور استوديو الكتالوج" : "Catalog studio queue"}
					locale={locale}
					jobs={[
						{
							id: "g1",
							type: "image",
							prompt: locale === "ar" ? "إبريق خزفي" : "Kettle photo",
							status: "running",
							progress: 64,
						},
						{
							id: "g3",
							type: "audio",
							prompt: locale === "ar" ? "تعليق صوتي" : "Voiceover",
							status: "done",
							seconds: 14,
						},
					]}
				/>
			);
		case "BuildStatus":
			return (
				<BuildStatus
					heading={locale === "ar" ? "حالة البناء" : "Build status"}
					locale={locale}
					stages={[
						{ id: "market", label: locale === "ar" ? "السوق" : "Market", state: "running", agent: "machu" },
						{ id: "website", label: locale === "ar" ? "الموقع" : "Website", state: "queued", agent: "angkor" },
					]}
					title={locale === "ar" ? "ماتشو: البحث في الويب" : "Machu is searching the web"}
					progress={0.4}
				/>
			);
		case "ActivityFeed":
			return (
				<ActivityFeed
					heading={locale === "ar" ? "سجل البحث المباشر" : "Live research feed"}
					subtitle={locale === "ar" ? "ماتشو · باحث السوق" : "Machu · Market researcher"}
					squadmate="machu"
					locale={locale}
					steps={[
						{
							id: "map",
							label: locale === "ar" ? "رصد المنافسين في الحي" : "Mapping nearby competitors",
							state: "done",
							count: 6,
							countLabel: locale === "ar" ? "مواقع" : "places",
						},
						{
							id: "reviews",
							label: locale === "ar" ? "قراءة تقييمات العملاء" : "Reading customer reviews",
							state: "running",
							count: 840,
							countLabel: locale === "ar" ? "تقييمًا" : "reviews",
						},
					]}
				/>
			);
		case "SiteBuildMap":
			return (
				<SiteBuildMap
					address="sara-cafe.tensquads.site"
					locale={locale}
					sections={[
						{ id: "hero", label: locale === "ar" ? "الواجهة" : "Hero", state: "done" },
						{
							id: "orders",
							label: locale === "ar" ? "الطلب والدفع" : "Order & checkout",
							shortLabel: locale === "ar" ? "الطلب" : "Order",
							state: "building",
						},
						{
							id: "hours",
							label: locale === "ar" ? "الساعات والموقع" : "Hours & location",
							shortLabel: locale === "ar" ? "الساعات" : "Hours",
							state: "queued",
							kind: "map",
						},
					]}
				/>
			);
		case "WebsiteBuildFrame":
			return (
				<WebsiteBuildFrame
					address="nightgriddle.sa"
					status="building"
					locale={locale}
					showSteps={false}
					showControls={false}
					sections={[
						{
							id: "hero",
							tag: locale === "ar" ? "مفتوح حتى ٣ فجراً" : "Open till 3 am",
							tagTone: "discovery",
							title: locale === "ar" ? "برجر سماش مقرمش في العليا" : "Crisp smash burgers in Olaya",
							body:
								locale === "ar" ? "شريحتا لحم على خبز بريوش محمّص." : "Double-seared beef on toasted brioche.",
							why: locale === "ar" ? "لا منافس بعد ١ فجراً." : "No competitor open after 01:00.",
							state: "done",
						},
					]}
				/>
			);
		case "BulkGeneration":
			return (
				<BulkGeneration
					locale={locale}
					title={locale === "ar" ? "أوصاف المنتجات" : "Product descriptions"}
					instruction={locale === "ar" ? "جملتان لكل منتج بأسلوب واضح." : "Two plain sentences per product."}
					costPerRow={0.22}
					agent="rio"
					rows={[
						{
							id: "sku-1042",
							name: locale === "ar" ? "إبريق ترشيح خزفي" : "Ceramic pour-over kettle",
							status: "done",
						},
						{
							id: "sku-1048",
							name: locale === "ar" ? "مفرش طاولة كتان" : "Linen table runner",
							status: "running",
						},
					]}
				/>
			);
		case "TaskQueue":
			return (
				<TaskQueue
					locale={locale}
					tasks={[
						{
							id: "t1",
							agent: "zurich",
							title: locale === "ar" ? "مطابقة التسويات" : "Reconcile settlements",
							step: locale === "ar" ? "١١٢ دفعة" : "112 payouts",
							state: "running",
							progress: 68,
						},
						{
							id: "t2",
							agent: "rio",
							title: locale === "ar" ? "صور المنتجات" : "Product photos",
							state: "queued",
						},
					]}
				/>
			);
		case "Squadmate":
			// Portraits under 64 px move with CSS only, so no card loads the 3D scene.
			return (
				<div className="catalog-squad">
					{(["petra", "machu", "angkor"] as const).map((agent) => (
						<Squadmate
							key={agent}
							agent={agent}
							state={playing ? "running" : "idle"}
							size={56}
							locale={locale}
							animated={playing}
						/>
					))}
				</div>
			);
		default: {
			const sample = cardSamples[name];
			const played = playing ? playedStreams[name] : undefined;
			let stream = sample && fixture ? sample(fixture) : fixture;
			if (played) stream = played(stream ?? "");
			const key = ["Accordion", "Pagination", "Tabs", "Tree"].includes(name) ? stream : undefined;
			return <TensquadsRenderer key={key} stream={stream} locale={locale} />;
		}
	}
}
