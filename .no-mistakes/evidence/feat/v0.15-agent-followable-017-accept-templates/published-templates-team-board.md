# Team board

People and squadmates in one live thread, with presence, AgentRuns and a RunWaterfall work pane.

## When to use

What Team board is built for, and when another template fits better.

### Use it when

- People and multiple squadmates collaborate in one shared thread and need to inspect background jobs beside the chat.
- Reviewers need live presence, @mention hand-offs, inline AgentRun progress and a RunWaterfall timeline in one workspace.

### When not to use

- For a 1-on-1 conversation with Petra and inline OpenUI forms, use Chat instead.
- For reviewing metrics, trends and completed tasks without a live thread, use Dashboard instead.

## Components used

- `Sidebar` (via `AppShell`) — workspace navigation and online squad list.
- `PageHeader` — board title, subtitle, `AvatarStack` presence summary and Board rules action.
- `Avatar`, `AvatarStack` — person and squadmate avatars with live presence dots and overflow count.
- `Chat` — shared message stream with `@mention` composer and `ChatAssistantMessage` `invokedBy` labels.
- `AgentRun` — inline step-by-step run cards in messages and the attention queue.
- `RunWaterfall` — multi-lane timeline for long background jobs with playhead and step details.
- `Timeline` — chronological event log for the selected run.
- `SegmentedControl`, `Dialog` — phone switcher between Thread and Live work, and bottom-sheet `Dialog` for run timelines.
- `Card`, `Badge`, `Button`, `Menu`, `Toast` — structured panels, state badges, actions, `@mention` picker and sample notices.
- `Icon` (`@tensquads/ui/icons`) — `close` glyph (`14px`) for dismissing the reply bar and phone timeline sheet.

### Hand-built local glyphs

`BoardIcon` in `TeamBoard.tsx` draws four `aria-hidden="true"` inline SVGs on a `viewBox="0 0 16 16"` grid with `fill="none"`, `stroke="currentColor"`, `strokeWidth="1.6"`, and `strokeLinecap="round"` (plus `strokeLinejoin="round"` on `at`, `reply`, and `timeline`), because `@tensquads/ui/icons` does not ship these glyphs:

- `sliders` — three horizontal slider rails with filled `currentColor` knobs (Board rules button).
- `at` — `@` symbol (composer mention button).
- `reply` — curved reply arrow (message Reply button).
- `timeline` — vertical rail with three horizontal event bars (Timeline trigger on messages and runs).

## Code

Copy `templates/team-board/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `TeamBoard` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./team-board.css";
```

- [View on GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/team-board)

### TeamBoard.tsx

```tsx
"use client";

import { Icon } from "@tensquads/ui/icons";
import {
	AgentRun,
	type AgentRunAction,
	type AgentRunActionEvent,
	type AgentRunState,
	type AgentRunStep,
	Avatar,
	type AvatarPresence,
	AvatarStack,
	Badge,
	Button,
	Card,
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatLog,
	createToaster,
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogTitle,
	Menu,
	MenuContent,
	MenuItem,
	MenuTrigger,
	PageHeader,
	RunWaterfall,
	type RunWaterfallAction,
	type RunWaterfallState,
	type RunWaterfallStep,
	type RunWaterfallTimeUnit,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	squadmateCharacterName,
	Timeline,
	TimelineConnector,
	TimelineDescription,
	TimelineItem,
	TimelineMarker,
	type TimelineStatus,
	TimelineTime,
	TimelineTitle,
	type TimelineTone,
	ToastRegion,
} from "@tensquads/ui/react";
import type { AgentSlug, AgentState, Locale } from "@tensquads/ui/schemas";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AppShell, type AppShellProps, appShellCopy } from "../app-shell/AppShell";

export type TeamBoardMember = {
	id: string;
	kind: "person" | "squadmate";
	name: string;
	role: string;
	initials?: string;
	squadmate?: AgentSlug;
	state?: AgentState;
	presence: AvatarPresence;
};

export type TeamBoardReaction = {
	label: string;
	count: number;
	reacted?: boolean;
};

export type TeamBoardTimelineEvent = {
	id: string;
	title: string;
	description?: string;
	time: string;
	tone?: TimelineTone;
	status?: TimelineStatus;
};

export type TeamBoardRun = {
	id: string;
	agent: AgentSlug;
	title: string;
	state: AgentRunState;
	elapsed?: string;
	progress?: number | null;
	progressLabel?: string;
	steps: readonly AgentRunStep[];
	note?: string;
	error?: string;
	action?: Omit<AgentRunAction, "onClick">;
	secondaryAction?: Omit<AgentRunAction, "onClick">;
	timeline?: readonly TeamBoardTimelineEvent[];
};

export type TeamBoardJob = {
	id: string;
	title: string;
	subtitle?: string;
	state: RunWaterfallState;
	scale: number;
	unit?: RunWaterfallTimeUnit;
	ticks?: readonly number[];
	now?: number;
	pauseNote?: string;
	steps: readonly RunWaterfallStep[];
};

export type TeamBoardMessage = {
	id: string;
	kind: "person" | "squadmate";
	author: string;
	role?: string;
	initials?: string;
	squadmate?: AgentSlug;
	state?: AgentState;
	presence?: AvatarPresence;
	invokedBy?: string;
	timestamp: string;
	text: string;
	replyTo?: { id: string; author: string; excerpt: string };
	reactions?: readonly TeamBoardReaction[];
	runId?: string;
};

export type TeamBoardPostPayload = {
	text: string;
	mentions: string[];
	replyToId?: string;
};

export type TeamBoardProps = {
	locale?: Locale;
	links?: AppShellProps["links"];
	title?: string;
	subtitle?: string;
	threadTitle?: string;
	members?: readonly TeamBoardMember[];
	messages?: readonly TeamBoardMessage[];
	runs?: readonly TeamBoardRun[];
	jobs?: readonly TeamBoardJob[];
	onPost?: (payload: TeamBoardPostPayload) => void;
	onReply?: (messageId: string, text: string) => void;
	onReact?: (messageId: string, reaction: string) => void;
	onMention?: (member: TeamBoardMember) => void;
	onRunAction?: (runId: string, event: AgentRunActionEvent) => void;
	onJobAction?: (jobId: string, action: RunWaterfallAction, payload?: { stepId?: string }) => void;
	onBoardRules?: () => void;
};

const desktopQuery = "(min-width: 1024px)";
function subscribeToDesktop(change: () => void) {
	const media = window.matchMedia(desktopQuery);
	media.addEventListener("change", change);
	return () => media.removeEventListener("change", change);
}
const getDesktop = () => window.matchMedia(desktopQuery).matches;
const getServerDesktop = () => true;

function formatNumber(value: number, locale: Locale) {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function formatSar(value: number, locale: Locale) {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		style: "currency",
		currency: "SAR",
	}).format(value);
}

const icons = {
	sliders: "M2.5 4h11M2.5 8h11M2.5 12h11",
	at: "M10.6 8v.8a1.9 1.9 0 0 0 3.8 0V8a6.4 6.4 0 1 0-2.4 5",
	reply: "M6 7 3 10l3 3M3 10h7a3 3 0 0 1 3 3v1",
	timeline: "M4 4v8M8 4h5M8 8h4M8 12h5",
};

function BoardIcon({ name }: { name: keyof typeof icons }) {
	if (name === "at") {
		return (
			<svg
				aria-hidden="true"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<circle cx="8" cy="8" r="2.6" />
				<path d={icons.at} />
			</svg>
		);
	}
	if (name === "sliders") {
		return (
			<svg
				aria-hidden="true"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
			>
				<path d={icons.sliders} />
				<circle cx="5.5" cy="4" r="1.4" fill="currentColor" />
				<circle cx="10.5" cy="8" r="1.4" fill="currentColor" />
				<circle cx="7" cy="12" r="1.4" fill="currentColor" />
			</svg>
		);
	}
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={icons[name]} />
		</svg>
	);
}

const boardCopy = {
	en: {
		workspace: "Store workspace",
		brandMark: "S",
		owner: "Moe",
		ownerInitials: "M",
		ownerRole: "Store owner",
		lead: "Squad lead",
		roles: { pisa: "Orders", kyoto: "Support", rio: "Marketing", zurich: "Finance", giza: "Inventory" },
		title: "Team board",
		subtitle: "Order fulfillment and background jobs in one thread.",
		threadTitle: "Order fulfillment",
		online: (count: string) => `${count} online`,
		activeRuns: (count: string) => `${count} active runs`,
		boardRules: "Board rules",
		viewsLabel: "Board views",
		tabThread: "Thread",
		tabWork: "Live work",
		liveWorkTitle: "Live work",
		liveWorkSubtitle: "Long background jobs and runs needing attention",
		needsAttention: "Runs needing attention",
		timelineTitle: "Run timeline",
		viewTimeline: "Timeline",
		closeTimeline: "Close run timeline",
		reply: "Reply",
		replyingTo: (name: string) => `Replying to ${name}`,
		cancelReply: "Cancel reply",
		ackLabel: "Ack",
		mention: "Mention",
		mentionButton: "Mention a member",
		composerPlaceholder: "Message the team or @mention a squadmate",
		sendLabel: "Send message",
		now: "Just now",
		shippedTitle: "Dispatch confirmation shipped",
		shippedBody: "Sent to customer for order #1044.",
		pausedTitle: "Run paused",
		resumedTitle: "Run resumed",
		retriedTitle: "Run retried",
		rulesTitle: "Board rules active",
		rulesBody: "Squadmates ask Moe before confirming payouts or refunds.",
		jobPaused: "Background job paused",
		jobResumed: "Background job resumed",
		jobRetried: "Background job retried",
		draftOpened: "Draft ready for review",
		draftBody: "Opened the bilingual receipt draft for #1044.",
	},
	ar: {
		workspace: "مساحة عمل المتجر",
		brandMark: "م",
		owner: "مو",
		ownerInitials: "م",
		ownerRole: "صاحب المتجر",
		lead: "قائدة الفريق",
		roles: { pisa: "الطلبات", kyoto: "الدعم", rio: "التسويق", zurich: "المالية", giza: "المخزون" },
		title: "لوحة الفريق",
		subtitle: "تنفيذ الطلبات ومهام الخلفية في محادثة واحدة.",
		threadTitle: "تنفيذ الطلبات",
		online: (count: string) => `${count} متصلون`,
		activeRuns: (count: string) => `${count} مهام نشطة`,
		boardRules: "قواعد اللوحة",
		viewsLabel: "عروض اللوحة",
		tabThread: "المحادثة",
		tabWork: "العمل الجاري",
		liveWorkTitle: "العمل الجاري",
		liveWorkSubtitle: "مهام الخلفية الطويلة والمهام التي تحتاج متابعة",
		needsAttention: "مهام تحتاج متابعة",
		timelineTitle: "الخط الزمني للمهمة",
		viewTimeline: "الخط الزمني",
		closeTimeline: "إغلاق الخط الزمني",
		reply: "رد",
		replyingTo: (name: string) => `الرد على ${name}`,
		cancelReply: "إلغاء الرد",
		ackLabel: "موافق",
		mention: "إشارة",
		mentionButton: "الإشارة إلى عضو",
		composerPlaceholder: "اكتب للفريق أو أشر إلى أحد أعضاء الفريق بـ @",
		sendLabel: "إرسال الرسالة",
		now: "الآن",
		shippedTitle: "تم إرسال تأكيد الشحن",
		shippedBody: "أُرسل إلى العميل للطلب #1044.",
		pausedTitle: "تم إيقاف المهمة مؤقتًا",
		resumedTitle: "استؤنفت المهمة",
		retriedTitle: "أُعيد تشغيل المهمة",
		rulesTitle: "قواعد اللوحة مفعّلة",
		rulesBody: "يطلب الفريق موافقة مو قبل تأكيد الصرف أو الاسترداد.",
		jobPaused: "تم إيقاف مهمة الخلفية مؤقتًا",
		jobResumed: "استؤنفت مهمة الخلفية",
		jobRetried: "أُعيد تشغيل مهمة الخلفية",
		draftOpened: "المسودة جاهزة للمراجعة",
		draftBody: "فُتحت مسودة الإيصال بالعربية والإنجليزية للطلب #1044.",
	},
} as const;

export function createTeamBoardSampleData(locale: Locale): {
	members: TeamBoardMember[];
	messages: TeamBoardMessage[];
	runs: TeamBoardRun[];
	jobs: TeamBoardJob[];
} {
	const t = boardCopy[locale];
	const petra = squadmateCharacterName("petra", locale);
	const pisa = squadmateCharacterName("pisa", locale);
	const kyoto = squadmateCharacterName("kyoto", locale);
	const rio = squadmateCharacterName("rio", locale);
	const zurich = squadmateCharacterName("zurich", locale);
	const giza = squadmateCharacterName("giza", locale);

	const members: TeamBoardMember[] = [
		{ id: "moe", kind: "person", name: t.owner, role: t.ownerRole, initials: t.ownerInitials, presence: "online" },
		{
			id: "petra",
			kind: "squadmate",
			name: petra,
			role: t.lead,
			squadmate: "petra",
			state: "idle",
			presence: "online",
		},
		{
			id: "pisa",
			kind: "squadmate",
			name: pisa,
			role: t.roles.pisa,
			squadmate: "pisa",
			state: "running",
			presence: "online",
		},
		{
			id: "kyoto",
			kind: "squadmate",
			name: kyoto,
			role: t.roles.kyoto,
			squadmate: "kyoto",
			state: "done",
			presence: "online",
		},
		{
			id: "rio",
			kind: "squadmate",
			name: rio,
			role: t.roles.rio,
			squadmate: "rio",
			state: "done",
			presence: "online",
		},
		{
			id: "zurich",
			kind: "squadmate",
			name: zurich,
			role: t.roles.zurich,
			squadmate: "zurich",
			state: "blocked",
			presence: "away",
		},
		{
			id: "giza",
			kind: "squadmate",
			name: giza,
			role: t.roles.giza,
			squadmate: "giza",
			state: "escalated",
			presence: "online",
		},
	];

	if (locale === "ar") {
		const runs: TeamBoardRun[] = [
			{
				id: "run-408",
				agent: "pisa",
				title: "تجهيز الشحن السريع",
				state: "working",
				elapsed: "٠٠:١٨",
				progress: 60,
				progressLabel: "٣ من ٥ خطوات",
				steps: [
					{ id: "s1", status: "done", label: "التحقّق من تحصيل الدفع للطلب #1044" },
					{ id: "s2", status: "done", label: "تأكيد توفر ٤ قطع في مستودع الرياض" },
					{ id: "s3", status: "active", label: "طلب بوليصة شحن سريع من أرامكس" },
					{ id: "s4", status: "pending", label: "إرفاق البوليصة بالطلب #1044" },
					{ id: "s5", status: "pending", label: "إرسال رابط التتبع إلى العميل" },
				],
				action: { name: "pause", label: "إيقاف مؤقت", icon: "pause" },
				timeline: [
					{
						id: "e1",
						title: "بدء المهمة",
						description: "بيزا عبر مو",
						time: "٠٩:٤٢:٠١",
						tone: "default",
						status: "complete",
					},
					{
						id: "e2",
						title: "تأكيد الدفع",
						description: "مدى •• ٤٤٢١ محصّل",
						time: "٠٩:٤٢:٠٤",
						tone: "success",
						status: "complete",
					},
					{
						id: "e3",
						title: "حجز المخزون",
						description: "حجز ٤ قطع مع الجيزة",
						time: "٠٩:٤٢:٠٩",
						tone: "success",
						status: "complete",
					},
					{
						id: "e4",
						title: "إعادة محاولة الشحن",
						description: "تجاوز الحد، أُعيدت بعد ثانيتين",
						time: "٠٩:٤٢:١٤",
						tone: "warning",
						status: "complete",
					},
					{
						id: "e5",
						title: "إصدار البوليصة",
						description: "ملصق شحن أرامكس السريع",
						time: "٠٩:٤٢:١٨",
						tone: "info",
						status: "current",
					},
				],
			},
			{
				id: "run-409",
				agent: "kyoto",
				title: "إعداد رسالة تأكيد الشحن",
				state: "done",
				elapsed: "٠٠:١١",
				steps: [
					{ id: "k1", status: "done", label: "قراءة محادثة العميل للطلب #1044" },
					{ id: "k2", status: "done", label: "التأكّد من عدم طلب تغليف هدية" },
					{ id: "k3", status: "done", label: "تجهيز الإيصال بالعربية والإنجليزية" },
				],
				action: { name: "ship", label: "إرسال", icon: "ship" },
				secondaryAction: { name: "draft", label: "عرض المسودة", icon: "none" },
				timeline: [
					{
						id: "ke1",
						title: "بدء المهمة",
						description: "كيوتو عبر مو",
						time: "٠٩:٤٥:٠٢",
						tone: "default",
						status: "complete",
					},
					{
						id: "ke2",
						title: "مراجعة البريد",
						description: "لا يوجد طلب تغليف هدية",
						time: "٠٩:٤٥:٠٨",
						tone: "success",
						status: "complete",
					},
					{
						id: "ke3",
						title: "تجهيز المسودة",
						description: "جاهزة للإرسال للطلب #1044",
						time: "٠٩:٤٥:١٣",
						tone: "success",
						status: "current",
					},
				],
			},
			{
				id: "run-410",
				agent: "zurich",
				title: "مطابقة دفعة تسوية مدى",
				state: "paused",
				elapsed: "٠١:٢٤",
				note: `بانتظار تأكيد مو لصرف مبلغ ${formatSar(14280, "ar")}.`,
				steps: [
					{ id: "z1", status: "done", label: "مطابقة ٣٨ طلبًا محصّلًا" },
					{ id: "z2", status: "paused", label: "تأكيد حد صرف التسوية" },
				],
				action: { name: "resume", label: "متابعة", icon: "play" },
				timeline: [
					{
						id: "ze1",
						title: "بدء المطابقة",
						description: "زيورخ عبر مو",
						time: "٠٩:٣٠:٠٠",
						tone: "default",
						status: "complete",
					},
					{
						id: "ze2",
						title: "تجاوز حد الصرف",
						description: `المبلغ ${formatSar(14280, "ar")} يحتاج موافقة مو`,
						time: "٠٩:٣١:٢٤",
						tone: "warning",
						status: "current",
					},
				],
			},
			{
				id: "run-411",
				agent: "giza",
				title: "مزامنة مخزون مستودع الرياض",
				state: "failed",
				elapsed: "٠٠:٤٢",
				error: "انتهت مهلة الاتصال بالمستودع للصنف SKU-4412 (504).",
				steps: [
					{ id: "g1", status: "done", label: "جلب فروقات المخزون لـ ٢٤ صنفًا" },
					{ id: "g2", status: "failed", label: "حجز المخزون للصنف SKU-4412" },
				],
				action: { name: "retry", label: "إعادة المحاولة", icon: "retry" },
				timeline: [
					{
						id: "ge1",
						title: "بدء المزامنة",
						description: "الجيزة عبر مو",
						time: "٠٩:٣٨:١٠",
						tone: "default",
						status: "complete",
					},
					{
						id: "ge2",
						title: "فشل الاتصال",
						description: "انتهت مهلة الصنف SKU-4412 (504)",
						time: "٠٩:٣٨:٥٢",
						tone: "danger",
						status: "current",
					},
				],
			},
		];

		const messages: TeamBoardMessage[] = [
			{
				id: "m1",
				kind: "person",
				author: t.owner,
				role: t.ownerRole,
				initials: t.ownerInitials,
				presence: "online",
				timestamp: "٠٩:٤٢",
				text: "الطلب #1044 محدّد للشحن السريع. @بيزا تحقّق من المخزون مع الجيزة وجهّز بوليصة الشحن.",
				reactions: [{ label: t.ackLabel, count: 1 }],
			},
			{
				id: "m2",
				kind: "squadmate",
				author: pisa,
				squadmate: "pisa",
				state: "running",
				presence: "online",
				invokedBy: t.owner,
				timestamp: "٠٩:٤٢",
				text: "جارٍ التحقّق من مخزون الرياض للطلب #1044 وطلب بوليصة الشحن السريع.",
				runId: "run-408",
			},
			{
				id: "m3",
				kind: "person",
				author: t.owner,
				role: t.ownerRole,
				initials: t.ownerInitials,
				presence: "online",
				timestamp: "٠٩:٤٥",
				text: "شكرًا. @كيوتو تحقّق إن كان العميل طلب تغليف هدية للطلب #1044.",
			},
			{
				id: "m4",
				kind: "squadmate",
				author: kyoto,
				squadmate: "kyoto",
				state: "done",
				presence: "online",
				invokedBy: t.owner,
				timestamp: "٠٩:٤٦",
				text: "تمت مراجعة رسائل الدعم. لم يُطلب تغليف هدية، ومسودة تأكيد الشحن جاهزة للإرسال.",
				runId: "run-409",
				reactions: [{ label: t.ackLabel, count: 1, reacted: true }],
			},
		];

		const jobs: TeamBoardJob[] = [
			{
				id: "job-market",
				title: "بحث سوق المستلزمات المنزلية في الرياض",
				subtitle: "٣ أعضاء · مسودة خطة الإطلاق قيد الكتابة",
				state: "working",
				scale: 25,
				unit: "minutes",
				now: 17.5,
				steps: [
					{
						id: "plan",
						agent: "petra",
						title: "تحديد نطاق البحث",
						start: 0,
						duration: 2.5,
						status: "done",
						detail: {
							input: "ملخّص مو: مقارنة شرائح الأسعار ومواعيد التوصيل للمستلزمات المنزلية في الرياض.",
							outputs: [{ kind: "draft", label: "نطاق البحث", meta: "٤ فئات · ٣ شرائح سعر" }],
						},
					},
					{
						id: "search",
						agent: "rio",
						title: "جمع بيانات السوق",
						start: 2.5,
						duration: 11.5,
						status: "done",
						children: [
							{
								id: "queries",
								agent: "rio",
								title: "تجميع عيّنات الأسعار والتوصيل",
								start: 2.5,
								duration: 5,
								status: "done",
								detail: {
									input: "أواني المائدة والكتان المنزلي وخيارات التوصيل خلال ٢٤ ساعة في الرياض.",
									outputs: [{ kind: "file", label: "riyadh-pricing.csv", meta: "١٨ منتجًا مقارنًا" }],
								},
							},
							{
								id: "compare",
								agent: "rio",
								title: "تلخيص فجوات التوصيل",
								start: 7.5,
								duration: 6.5,
								status: "done",
								detail: {
									input: "نتائج مقارنة الأسعار ومدة التوصيل السريع.",
									outputs: [{ kind: "file", label: "market-summary.md", meta: "٣ فجوات سعرية · فرصتا توصيل" }],
								},
							},
						],
					},
					{
						id: "draft",
						agent: "kyoto",
						title: "صياغة خطة الإطلاق",
						start: 14.5,
						duration: 3,
						status: "running",
						detail: {
							input: "ملخّص السوق مع توصيات التوصيل السريع لخطة الإطلاق.",
							outputs: [{ kind: "draft", label: "خطة الإطلاق (مسودة)", meta: "تُحدّث الآن" }],
						},
					},
				],
			},
		];

		return { members, messages, runs, jobs };
	}

	const runs: TeamBoardRun[] = [
		{
			id: "run-408",
			agent: "pisa",
			title: "Prepare express dispatch",
			state: "working",
			elapsed: "00:18",
			progress: 60,
			progressLabel: "3 of 5 steps",
			steps: [
				{ id: "s1", status: "done", label: "Verify payment capture for #1044" },
				{ id: "s2", status: "done", label: "Confirm 4 units in Riyadh warehouse" },
				{ id: "s3", status: "active", label: "Request Aramex express waybill" },
				{ id: "s4", status: "pending", label: "Attach waybill to order #1044" },
				{ id: "s5", status: "pending", label: "Send tracking link to customer" },
			],
			action: { name: "pause", label: "Pause", icon: "pause" },
			timeline: [
				{
					id: "e1",
					title: "Run invoked",
					description: "Pisa via Moe",
					time: "09:42:01",
					tone: "default",
					status: "complete",
				},
				{
					id: "e2",
					title: "Payment verified",
					description: "Mada •• 4421 captured",
					time: "09:42:04",
					tone: "success",
					status: "complete",
				},
				{
					id: "e3",
					title: "Stock reserved",
					description: "4 units locked with Giza",
					time: "09:42:09",
					tone: "success",
					status: "complete",
				},
				{
					id: "e4",
					title: "Courier API retry",
					description: "Rate limit, retried after 2 s",
					time: "09:42:14",
					tone: "warning",
					status: "complete",
				},
				{
					id: "e5",
					title: "Generating waybill",
					description: "Aramex express label",
					time: "09:42:18",
					tone: "info",
					status: "current",
				},
			],
		},
		{
			id: "run-409",
			agent: "kyoto",
			title: "Draft dispatch confirmation",
			state: "done",
			elapsed: "00:11",
			steps: [
				{ id: "k1", status: "done", label: "Read customer thread for #1044" },
				{ id: "k2", status: "done", label: "Confirm no gift wrap requested" },
				{ id: "k3", status: "done", label: "Prepare English and Arabic receipt" },
			],
			action: { name: "ship", label: "Ship", icon: "ship" },
			secondaryAction: { name: "draft", label: "View draft", icon: "none" },
			timeline: [
				{
					id: "ke1",
					title: "Run invoked",
					description: "Kyoto via Moe",
					time: "09:45:02",
					tone: "default",
					status: "complete",
				},
				{
					id: "ke2",
					title: "Inbox reviewed",
					description: "No gift wrap requested",
					time: "09:45:08",
					tone: "success",
					status: "complete",
				},
				{
					id: "ke3",
					title: "Draft ready",
					description: "Ready to ship for order #1044",
					time: "09:45:13",
					tone: "success",
					status: "current",
				},
			],
		},
		{
			id: "run-410",
			agent: "zurich",
			title: "Reconcile Mada settlement batch",
			state: "paused",
			elapsed: "01:24",
			note: `Waiting for Moe to confirm ${formatSar(14280, "en")} payout.`,
			steps: [
				{ id: "z1", status: "done", label: "Match 38 captured orders" },
				{ id: "z2", status: "paused", label: "Confirm settlement payout threshold" },
			],
			action: { name: "resume", label: "Resume", icon: "play" },
			timeline: [
				{
					id: "ze1",
					title: "Batch started",
					description: "Zurich via Moe",
					time: "09:30:00",
					tone: "default",
					status: "complete",
				},
				{
					id: "ze2",
					title: "Payout threshold reached",
					description: `${formatSar(14280, "en")} waiting for Moe`,
					time: "09:31:24",
					tone: "warning",
					status: "current",
				},
			],
		},
		{
			id: "run-411",
			agent: "giza",
			title: "Sync Riyadh warehouse stock",
			state: "failed",
			elapsed: "00:42",
			error: "Warehouse connector timed out on SKU-4412 (504).",
			steps: [
				{ id: "g1", status: "done", label: "Fetch stock delta for 24 SKUs" },
				{ id: "g2", status: "failed", label: "Push inventory lock for SKU-4412" },
			],
			action: { name: "retry", label: "Retry", icon: "retry" },
			timeline: [
				{
					id: "ge1",
					title: "Sync started",
					description: "Giza via Moe",
					time: "09:38:10",
					tone: "default",
					status: "complete",
				},
				{
					id: "ge2",
					title: "Connector timeout",
					description: "SKU-4412 failed with 504",
					time: "09:38:52",
					tone: "danger",
					status: "current",
				},
			],
		},
	];

	const messages: TeamBoardMessage[] = [
		{
			id: "m1",
			kind: "person",
			author: t.owner,
			role: t.ownerRole,
			initials: t.ownerInitials,
			presence: "online",
			timestamp: "09:42",
			text: "Order #1044 is flagged for express dispatch. @Pisa check stock with Giza and prepare the shipment label.",
			reactions: [{ label: t.ackLabel, count: 1 }],
		},
		{
			id: "m2",
			kind: "squadmate",
			author: pisa,
			squadmate: "pisa",
			state: "running",
			presence: "online",
			invokedBy: t.owner,
			timestamp: "09:42",
			text: "Checking Riyadh stock for order #1044 and requesting the express courier waybill.",
			runId: "run-408",
		},
		{
			id: "m3",
			kind: "person",
			author: t.owner,
			role: t.ownerRole,
			initials: t.ownerInitials,
			presence: "online",
			timestamp: "09:45",
			text: "Thanks. @Kyoto check whether the customer asked for gift wrapping on #1044.",
		},
		{
			id: "m4",
			kind: "squadmate",
			author: kyoto,
			squadmate: "kyoto",
			state: "done",
			presence: "online",
			invokedBy: t.owner,
			timestamp: "09:46",
			text: "Checked the support inbox. No gift wrap was requested; the dispatch confirmation is ready to ship.",
			runId: "run-409",
			reactions: [{ label: t.ackLabel, count: 1, reacted: true }],
		},
	];

	const jobs: TeamBoardJob[] = [
		{
			id: "job-market",
			title: "Research the Riyadh home-goods market",
			subtitle: "3 squadmates · Launch plan draft in progress",
			state: "working",
			scale: 25,
			unit: "minutes",
			now: 17.5,
			steps: [
				{
					id: "plan",
					agent: "petra",
					title: "Plan research scope",
					start: 0,
					duration: 2.5,
					status: "done",
					detail: {
						input: "Brief from Moe: compare delivery promises, price bands and launch messaging in Riyadh.",
						outputs: [{ kind: "draft", label: "Research brief", meta: "4 categories · 3 price bands" }],
					},
				},
				{
					id: "search",
					agent: "rio",
					title: "Collect market benchmarks",
					start: 2.5,
					duration: 11.5,
					status: "done",
					children: [
						{
							id: "queries",
							agent: "rio",
							title: "Sample pricing and delivery tiers",
							start: 2.5,
							duration: 5,
							status: "done",
							detail: {
								input: "Riyadh tableware, linen bedding and same-day delivery benchmarks.",
								outputs: [{ kind: "file", label: "riyadh-pricing.csv", meta: "18 catalog benchmarks" }],
							},
						},
						{
							id: "compare",
							agent: "rio",
							title: "Summarize delivery gaps",
							start: 7.5,
							duration: 6.5,
							status: "done",
							detail: {
								input: "Benchmarked delivery windows and bundle pricing.",
								outputs: [
									{
										kind: "file",
										label: "market-summary.md",
										meta: "3 pricing gaps · 2 delivery opportunities",
									},
								],
							},
						},
					],
				},
				{
					id: "draft",
					agent: "kyoto",
					title: "Draft launch plan",
					start: 14.5,
					duration: 3,
					status: "running",
					detail: {
						input: "Market summary and express delivery recommendations.",
						outputs: [{ kind: "draft", label: "Launch plan draft", meta: "Updating now" }],
					},
				},
			],
		},
	];

	return { members, messages, runs, jobs };
}

function mentionPattern(members: readonly TeamBoardMember[]) {
	const names = members.map((member) => member.name).sort((a, b) => b.length - a.length);
	const alternatives = names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
	return `(?<!\\S)@(?:${alternatives || "(?!)"})(?![\\p{L}\\p{N}_-])`;
}

function renderMessageText(text: string, members: readonly TeamBoardMember[]) {
	const parts = text.split(new RegExp(`(${mentionPattern(members)}|#[0-9]+|SKU-[0-9]+)`, "gu"));
	let offset = 0;
	return parts.map((part) => {
		const start = offset;
		offset += part.length;
		if (members.some((member) => part === `@${member.name}`)) {
			return (
				<span key={`${start}-${part}`} className="template-board__mention">
					{part}
				</span>
			);
		}
		if (part.startsWith("#") || part.startsWith("SKU-")) {
			return (
				<bdi key={`${start}-${part}`} dir="ltr">
					{part}
				</bdi>
			);
		}
		return part;
	});
}

function extractMentionQuery(value: string, members: readonly TeamBoardMember[], locale: Locale): string | null {
	const match = value.match(/(?:^|\s)@([^@\n]*[^\s@]|)$/u);
	const query = match?.[1];
	return query !== undefined &&
		members.some((member) => member.name.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)))
		? query
		: null;
}

export function TeamBoard({
	locale = "en",
	links,
	title,
	subtitle,
	threadTitle,
	members: propMembers,
	messages: propMessages,
	runs: propRuns,
	jobs: propJobs,
	onPost,
	onReply,
	onReact,
	onMention,
	onRunAction,
	onJobAction,
	onBoardRules,
}: TeamBoardProps) {
	const t = boardCopy[locale];
	const shell = appShellCopy[locale];
	const desktop = useSyncExternalStore(subscribeToDesktop, getDesktop, getServerDesktop);
	const [toaster] = useState(() => createToaster({ duration: 6000 }));
	const sample = useMemo(() => createTeamBoardSampleData(locale), [locale]);

	const [localMessages, setLocalMessages] = useState<TeamBoardMessage[]>(() => sample.messages);
	const [localRuns, setLocalRuns] = useState<TeamBoardRun[]>(() => sample.runs);
	const [localJobs, setLocalJobs] = useState<TeamBoardJob[]>(() => sample.jobs);

	const members = propMembers ?? sample.members;
	const messages = propMessages ?? localMessages;
	const runs = propRuns ?? localRuns;
	const jobs = propJobs ?? localJobs;
	const sampleMode = !propMembers && !propMessages && !propRuns && !propJobs;

	const [mobileTab, setMobileTab] = useState<"thread" | "work">("thread");
	const [selectedRunId, setSelectedRunId] = useState<string>(runs[0]?.id ?? "");
	const [sheetOpen, setSheetOpen] = useState(false);
	const timelineTriggerRef = useRef<HTMLElement | null>(null);

	const [draft, setDraft] = useState("");
	const [mentionOpen, setMentionOpen] = useState(false);
	const [selectedMentions, setSelectedMentions] = useState<{ id: string; start: number; end: number }[]>([]);
	const composerRef = useRef<HTMLTextAreaElement | null>(null);
	const mentionCaret = useRef<number | null>(null);
	const [replyTarget, setReplyTarget] = useState<TeamBoardMessage | null>(null);

	const runsById = useMemo(() => new Map(runs.map((run) => [run.id, run])), [runs]);
	const inlineRunIds = useMemo(
		() => new Set(messages.flatMap((message) => (message.runId ? [message.runId] : []))),
		[messages],
	);
	const paneRuns = useMemo(() => runs.filter((run) => !inlineRunIds.has(run.id)), [runs, inlineRunIds]);
	const selectedRun = runsById.get(selectedRunId) ?? runs[0];

	const onlineMembers = members.filter((member) => member.presence === "online");
	const activeRunCount =
		runs.filter((run) => run.state === "working").length + jobs.filter((job) => job.state === "working").length;
	const liveWorkCount = jobs.length + paneRuns.length;

	const mentionQuery = extractMentionQuery(draft, members, locale);
	const filteredMentions = useMemo(() => {
		const term = (mentionQuery ?? "").trim().toLocaleLowerCase(locale);
		if (!term) return members;
		return members.filter((member) => member.name.toLocaleLowerCase(locale).includes(term));
	}, [members, mentionQuery, locale]);
	function changeDraft(value: string) {
		let start = 0;
		while (start < draft.length && start < value.length && draft[start] === value[start]) start++;
		let oldEnd = draft.length;
		let newEnd = value.length;
		while (oldEnd > start && newEnd > start && draft[oldEnd - 1] === value[newEnd - 1]) {
			oldEnd--;
			newEnd--;
		}
		const delta = newEnd - oldEnd;
		setSelectedMentions((previous) =>
			previous.flatMap((mention) => {
				if (mention.end <= start) return [mention];
				if (mention.start >= oldEnd)
					return [{ ...mention, start: mention.start + delta, end: mention.end + delta }];
				return [];
			}),
		);
		setDraft(value);
		mentionCaret.current = null;
		setMentionOpen(extractMentionQuery(value, members, locale) !== null);
	}

	function selectMention(member: TeamBoardMember) {
		const prefix =
			mentionQuery !== null
				? draft.slice(0, draft.length - mentionQuery.length - 1)
				: `${draft}${draft && !draft.endsWith(" ") ? " " : ""}`;
		const next = `${prefix}@${member.name} `;
		setSelectedMentions((previous) => [
			...previous.filter((mention) => mention.end <= prefix.length),
			{ id: member.id, start: prefix.length, end: next.length - 1 },
		]);
		mentionCaret.current = next.length;
		setDraft(next);
		setMentionOpen(false);
		onMention?.(member);
	}

	function handleSend(text: string) {
		const matches = Array.from(draft.matchAll(new RegExp(mentionPattern(members), "gu")));
		const mentions = [
			...new Set(
				selectedMentions
					.filter(
						(mention) =>
							members.some(
								(member) =>
									member.id === mention.id && draft.slice(mention.start, mention.end) === `@${member.name}`,
							) &&
							matches.some(
								(match) => match.index === mention.start && match.index + match[0].length === mention.end,
							),
					)
					.map((mention) => mention.id),
			),
		];
		if (replyTarget) {
			onReply?.(replyTarget.id, text);
		}
		onPost?.({ text, mentions, replyToId: replyTarget?.id });
		if (!propMessages) {
			const nextMessage: TeamBoardMessage = {
				id: `local-${localMessages.length + 1}`,
				kind: "person",
				author: t.owner,
				role: t.ownerRole,
				initials: t.ownerInitials,
				presence: "online",
				timestamp: t.now,
				text,
				replyTo: replyTarget
					? {
							id: replyTarget.id,
							author: replyTarget.author,
							excerpt: replyTarget.text.slice(0, 64),
						}
					: undefined,
			};
			setLocalMessages((prev) => [...prev, nextMessage]);
		}
		setDraft("");
		setSelectedMentions([]);
		setMentionOpen(false);
		setReplyTarget(null);
	}

	function handleReact(messageId: string, label: string) {
		onReact?.(messageId, label);
		if (propMessages) return;
		setLocalMessages((prev) =>
			prev.map((message) => {
				if (message.id !== messageId) return message;
				const current = message.reactions ?? [];
				const existing = current.find((item) => item.label === label);
				const reactions = existing
					? current.map((item) =>
							item.label === label
								? {
										...item,
										reacted: !item.reacted,
										count: item.reacted ? Math.max(0, item.count - 1) : item.count + 1,
									}
								: item,
						)
					: [...current, { label, count: 1, reacted: true }];
				return { ...message, reactions };
			}),
		);
	}

	function handleRunAction(run: TeamBoardRun, event: AgentRunActionEvent) {
		onRunAction?.(run.id, event);
		if (!sampleMode) return;
		const actionName = event.name.toLowerCase();
		if (actionName === "ship") {
			toaster.success(t.shippedTitle, {
				description: t.shippedBody,
			});
			return;
		}
		if (actionName === "draft") {
			toaster.info(t.draftOpened, { description: t.draftBody });
			return;
		}
		setLocalRuns((prev) =>
			prev.map((item) => {
				if (item.id !== run.id) return item;
				if (actionName === "pause") {
					return {
						...item,
						state: "paused",
						action: { name: "resume", label: locale === "ar" ? "متابعة" : "Resume", icon: "play" },
					};
				}
				if (actionName === "resume" || actionName === "retry") {
					return {
						...item,
						state: "working",
						error: undefined,
						action: { name: "pause", label: locale === "ar" ? "إيقاف مؤقت" : "Pause", icon: "pause" },
					};
				}
				return item;
			}),
		);
		if (actionName === "pause") toaster.warning(t.pausedTitle, { description: run.title });
		if (actionName === "resume") toaster.info(t.resumedTitle, { description: run.title });
		if (actionName === "retry") toaster.info(t.retriedTitle, { description: run.title });
	}

	function handleJobAction(job: TeamBoardJob, action: RunWaterfallAction, payload?: { stepId?: string }) {
		onJobAction?.(job.id, action, payload);
		if (!sampleMode) return;
		setLocalJobs((prev) =>
			prev.map((item) => {
				if (item.id !== job.id) return item;
				if (action === "pause") return { ...item, state: "paused" };
				if (action === "resume" || action === "retry" || action === "retry-step")
					return { ...item, state: "working" };
				return item;
			}),
		);
		if (action === "pause") toaster.warning(t.jobPaused, { description: job.title });
		if (action === "resume") toaster.info(t.jobResumed, { description: job.title });
		if (action === "retry" || action === "retry-step") toaster.info(t.jobRetried, { description: job.title });
	}

	function openTimeline(runId: string, trigger: HTMLElement | null) {
		timelineTriggerRef.current = trigger;
		setSelectedRunId(runId);
		if (!desktop) setSheetOpen(true);
	}

	const timelineContent = selectedRun?.timeline && selectedRun.timeline.length > 0 && (
		<Timeline aria-label={`${t.timelineTitle}: ${selectedRun.title}`}>
			{selectedRun.timeline.map((item, index) => (
				<TimelineItem key={item.id} tone={item.tone} status={item.status}>
					<TimelineMarker />
					{index < (selectedRun.timeline?.length ?? 0) - 1 && <TimelineConnector />}
					<TimelineTitle>{item.title}</TimelineTitle>
					<TimelineTime>{item.time}</TimelineTime>
					{item.description && <TimelineDescription>{item.description}</TimelineDescription>}
				</TimelineItem>
			))}
		</Timeline>
	);

	const showThread = desktop || mobileTab === "thread";
	const showWork = desktop || mobileTab === "work";

	return (
		<AppShell
			locale={locale}
			current="board"
			links={links}
			showLauncher={false}
			copy={{
				...shell,
				brand: t.workspace,
				brandMark: t.brandMark,
				workspace: t.workspace,
				owner: t.owner,
				initials: t.ownerInitials,
				ownerRole: t.ownerRole,
			}}
			squad={[
				{
					agent: "petra",
					name: squadmateCharacterName("petra", locale),
					roleLabel: t.lead,
					meta: t.lead,
					state: "idle",
					status: "online",
					featured: true,
				},
				...(["pisa", "kyoto", "zurich", "giza"] as const).map((agent) => ({
					agent,
					name: squadmateCharacterName(agent, locale),
					roleLabel: t.roles[agent],
					state:
						agent === "pisa"
							? ("running" as const)
							: agent === "kyoto"
								? ("done" as const)
								: agent === "zurich"
									? ("blocked" as const)
									: ("escalated" as const),
					status: "online" as const,
				})),
			]}
		>
			<PageHeader
				title={title ?? t.title}
				subtitle={subtitle ?? t.subtitle}
				actions={
					<div className="template-board__header-actions">
						<div className="template-board__presence">
							<AvatarStack
								size="sm"
								max={4}
								locale={locale}
								items={members.map((member) => ({
									id: member.id,
									alt: member.name,
									initials: member.initials,
									squadmate: member.squadmate,
									state: member.state,
									presence: member.presence,
								}))}
							/>
							<span className="template-board__presence-count">
								{t.online(formatNumber(onlineMembers.length, locale))}
							</span>
						</div>
						<Button
							variant="soft"
							size="sm"
							onClick={() => {
								onBoardRules?.();
								if (sampleMode) toaster.info(t.rulesTitle, { description: t.rulesBody });
							}}
						>
							<span className="template-board__ico" aria-hidden="true">
								<BoardIcon name="sliders" />
							</span>
							{t.boardRules}
						</Button>
					</div>
				}
			/>

			{!desktop && (
				<div className="template-board__mobile-tabs">
					<SegmentedControl
						aria-label={t.viewsLabel}
						value={mobileTab}
						onValueChange={(value) => {
							if (value === "thread" || value === "work") setMobileTab(value);
						}}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem value="thread">{t.tabThread}</SegmentedControlItem>
						<SegmentedControlItem value="work">
							{t.tabWork} ({formatNumber(liveWorkCount, locale)})
						</SegmentedControlItem>
					</SegmentedControl>
				</div>
			)}

			<div className="template-board__layout">
				{showThread && (
					<Chat className="template-board__thread" aria-label={threadTitle ?? t.threadTitle}>
						<header className="template-board__thread-head">
							<div className="template-board__thread-title-row">
								<h2>{threadTitle ?? t.threadTitle}</h2>
								<Badge tone="info">{t.activeRuns(formatNumber(activeRunCount, locale))}</Badge>
							</div>
						</header>

						<ChatLog className="template-board__log" aria-label={threadTitle ?? t.threadTitle}>
							{messages.map((message) => {
								const attachedRun = message.runId ? runsById.get(message.runId) : undefined;
								const ack = message.reactions?.find((item) => item.label === t.ackLabel);
								const actionsRow = (
									<div className="template-board__msg-actions">
										<Button
											variant={ack?.reacted ? "soft" : "ghost"}
											size="sm"
											aria-pressed={Boolean(ack?.reacted)}
											onClick={() => handleReact(message.id, t.ackLabel)}
										>
											{t.ackLabel}
											{ack && ack.count > 0 ? ` · ${formatNumber(ack.count, locale)}` : ""}
										</Button>
										<Button variant="ghost" size="sm" onClick={() => setReplyTarget(message)}>
											<span className="template-board__ico" aria-hidden="true">
												<BoardIcon name="reply" />
											</span>
											{t.reply}
										</Button>
										{attachedRun?.timeline && attachedRun.timeline.length > 0 && (
											<Button
												variant="ghost"
												size="sm"
												onClick={(event) => openTimeline(attachedRun.id, event.currentTarget)}
											>
												<span className="template-board__ico" aria-hidden="true">
													<BoardIcon name="timeline" />
												</span>
												{t.viewTimeline}
											</Button>
										)}
									</div>
								);

								if (message.kind === "squadmate" && message.squadmate) {
									return (
										<ChatAssistantMessage
											key={message.id}
											className="template-board__agent-msg"
											locale={locale}
											author={message.author}
											invokedBy={message.invokedBy}
											timestamp={message.timestamp}
											avatar={
												<Avatar
													squadmate={message.squadmate}
													state={message.state ?? "idle"}
													size="md"
													presence={message.presence ?? "online"}
													locale={locale}
												/>
											}
											run={
												attachedRun && (
													<AgentRun
														agent={attachedRun.agent}
														title={attachedRun.title}
														state={attachedRun.state}
														elapsed={attachedRun.elapsed}
														progress={attachedRun.progress}
														progressLabel={attachedRun.progressLabel}
														steps={attachedRun.steps}
														note={attachedRun.note}
														error={attachedRun.error}
														action={attachedRun.action}
														secondaryAction={attachedRun.secondaryAction}
														locale={locale}
														onAction={(event) => handleRunAction(attachedRun, event)}
													/>
												)
											}
										>
											{message.replyTo && (
												<p className="template-board__reply-quote">
													<strong>{message.replyTo.author}:</strong> {message.replyTo.excerpt}
												</p>
											)}
											<p className="template-board__msg-text">{renderMessageText(message.text, members)}</p>
											{actionsRow}
										</ChatAssistantMessage>
									);
								}

								return (
									<article key={message.id} className="template-board__msg">
										<div className="template-board__msg-avatar">
											<Avatar
												initials={message.initials ?? t.ownerInitials}
												alt={message.author}
												size="md"
												presence={message.presence ?? "online"}
												locale={locale}
											/>
										</div>
										<div className="template-board__msg-body">
											<div className="template-board__msg-head">
												<strong className="template-board__msg-author">{message.author}</strong>
												{message.role && <span className="template-board__msg-role">{message.role}</span>}
												<time className="template-board__msg-time">{message.timestamp}</time>
											</div>
											{message.replyTo && (
												<p className="template-board__reply-quote">
													<strong>{message.replyTo.author}:</strong> {message.replyTo.excerpt}
												</p>
											)}
											<p className="template-board__msg-text">{renderMessageText(message.text, members)}</p>
											{actionsRow}
										</div>
									</article>
								);
							})}
						</ChatLog>

						<div className="template-board__composer-wrap">
							{replyTarget && (
								<div className="template-board__reply-bar">
									<span>{t.replyingTo(replyTarget.author)}</span>
									<Button
										variant="ghost"
										size="sm"
										iconOnly
										aria-label={t.cancelReply}
										onClick={() => setReplyTarget(null)}
									>
										<span className="template-board__ico" aria-hidden="true">
											<Icon name="close" size={14} />
										</span>
									</Button>
								</div>
							)}

							<ChatComposer
								className="template-board__composer"
								locale={locale}
								value={draft}
								onValueChange={changeDraft}
								onSend={handleSend}
								placeholder={t.composerPlaceholder}
								sendLabel={t.sendLabel}
								attach={
									<Menu
										open={mentionOpen}
										onOpenChange={(open) => {
											if (open) mentionCaret.current = null;
											setMentionOpen(open);
										}}
										onAction={(id) => {
											const member = members.find((item) => item.id === id);
											if (member) selectMention(member);
										}}
									>
										<MenuTrigger variant="ghost" aria-label={t.mentionButton}>
											<span className="template-board__ico" aria-hidden="true">
												<BoardIcon name="at" />
											</span>
										</MenuTrigger>
										<MenuContent
											side="top"
											align="start"
											aria-label={t.mention}
											finalFocus={
												mentionCaret.current === null
													? "trigger"
													: () => {
															const textarea = composerRef.current;
															if (mentionCaret.current !== null) {
																textarea?.setSelectionRange(mentionCaret.current, mentionCaret.current);
															}
															return textarea;
														}
											}
										>
											{filteredMentions.map((member) => (
												<MenuItem key={member.id} value={member.id} aria-label={member.name}>
													<Avatar
														initials={member.initials}
														squadmate={member.squadmate}
														state={member.state}
														alt={member.name}
														size="sm"
														presence={member.presence}
														locale={locale}
													/>
													<strong className="template-board__mention-name">{member.name}</strong>
													<span className="template-board__mention-meta">{member.role}</span>
												</MenuItem>
											))}
										</MenuContent>
									</Menu>
								}
								textareaProps={{ "aria-label": t.composerPlaceholder, ref: composerRef }}
							/>
						</div>
					</Chat>
				)}

				{showWork && (
					<aside className="template-board__work" aria-label={t.liveWorkTitle}>
						<Card
							title={t.liveWorkTitle}
							subtitle={t.liveWorkSubtitle}
							count={formatNumber(liveWorkCount, locale)}
						>
							<div className="template-board__work-stack">
								{jobs.map((job) => (
									<RunWaterfall
										key={job.id}
										title={job.title}
										subtitle={job.subtitle}
										state={job.state}
										scale={job.scale}
										unit={job.unit}
										ticks={job.ticks}
										now={job.now}
										pauseNote={job.pauseNote}
										steps={job.steps}
										locale={locale}
										onAction={(action, payload) => handleJobAction(job, action, payload)}
									/>
								))}

								{paneRuns.length > 0 && (
									<section className="template-board__pane-runs" aria-label={t.needsAttention}>
										{paneRuns.map((run) => (
											<div key={run.id} className="template-board__pane-run">
												<AgentRun
													agent={run.agent}
													title={run.title}
													state={run.state}
													elapsed={run.elapsed}
													progress={run.progress}
													progressLabel={run.progressLabel}
													steps={run.steps}
													note={run.note}
													error={run.error}
													action={run.action}
													secondaryAction={run.secondaryAction}
													compact
													locale={locale}
													onAction={(event) => handleRunAction(run, event)}
												/>
												{run.timeline && run.timeline.length > 0 && (
													<Button
														variant="ghost"
														size="sm"
														className="template-board__timeline-trigger"
														aria-pressed={desktop && selectedRun?.id === run.id}
														onClick={(event) => openTimeline(run.id, event.currentTarget)}
													>
														<span className="template-board__ico" aria-hidden="true">
															<BoardIcon name="timeline" />
														</span>
														{t.viewTimeline}: {run.title}
													</Button>
												)}
											</div>
										))}
									</section>
								)}
							</div>
						</Card>

						{desktop && selectedRun && timelineContent && (
							<Card
								title={t.timelineTitle}
								subtitle={`${squadmateCharacterName(selectedRun.agent, locale)} · ${selectedRun.id}`}
							>
								{timelineContent}
							</Card>
						)}
					</aside>
				)}
			</div>

			{!desktop && selectedRun && (
				<Dialog
					open={sheetOpen}
					onOpenChange={(open) => {
						if (!open) setSheetOpen(false);
					}}
				>
					<DialogBackdrop />
					<DialogContent
						className="template-board__sheet"
						initialFocus="content"
						finalFocus={() => timelineTriggerRef.current}
					>
						<div className="template-board__sheet-body">
							<header className="template-board__sheet-head">
								<div>
									<DialogTitle>{t.timelineTitle}</DialogTitle>
									<p className="template-board__sheet-subtitle">
										{squadmateCharacterName(selectedRun.agent, locale)} ·{" "}
										<bdi dir="ltr">{selectedRun.id}</bdi>
									</p>
								</div>
								<DialogClose
									aria-label={t.closeTimeline}
									render={
										<Button variant="ghost" size="sm" iconOnly aria-label={t.closeTimeline}>
											<span className="template-board__ico" aria-hidden="true">
												<Icon name="close" size={14} />
											</span>
										</Button>
									}
								/>
							</header>
							{timelineContent}
						</div>
					</DialogContent>
				</Dialog>
			)}

			<ToastRegion toaster={toaster} locale={locale} />
		</AppShell>
	);
}
```

### team-board.css

```css
.template-board__header-actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-3);
}

.template-board__presence {
	--ts-avatar-stack-ring: var(--ts-canvas);
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2-5);
}

.template-board__presence-count {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}

.template-board__ico {
	display: inline-grid;
	place-items: center;
	inline-size: var(--ts-icon-xs);
	block-size: var(--ts-icon-xs);
	flex: none;
}

.template-board__ico svg {
	inline-size: 100%;
	block-size: 100%;
}

.template-board__mobile-tabs {
	margin-block-end: var(--ts-space-4);
}

.template-board__mobile-tabs [data-slot="segmented-control"] {
	inline-size: 100%;
	background: var(--ts-segmented-track);
	border: 1px solid var(--ts-border-subtle);
}

.template-board__layout {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	align-items: start;
	gap: var(--ts-space-4);
}

@media (min-width: 1024px) {
	.template-board__layout {
		grid-template-columns: minmax(0, 1fr) minmax(20rem, 25rem);
	}
}

.template-board__thread {
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
	overflow: visible;
}

.template-board__thread-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4) var(--ts-space-5);
	border-block-end: 1px solid var(--ts-border-subtle);
}

.template-board__thread-title-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
}

.template-board__thread-head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
}

.template-board__log {
	padding: var(--ts-space-5);
}

.template-board__log .ts-chat__log-content {
	max-inline-size: none;
	gap: var(--ts-space-5);
}

.template-board__msg {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr);
	gap: var(--ts-space-3);
	align-items: start;
}

.template-board__msg-avatar {
	padding-block-start: var(--ts-space-0-5);
}

.template-board__msg-body {
	display: grid;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}

.template-board__msg-head {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	gap: var(--ts-space-2);
}

.template-board__msg-author {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}

.template-board__msg-role {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

.template-board__msg-time {
	margin-inline-start: auto;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-variant-numeric: tabular-nums;
}

.template-board__msg-text {
	margin: 0;
	max-inline-size: 66ch;
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	overflow-wrap: anywhere;
}

.template-board__mention {
	display: inline-flex;
	align-items: center;
	padding-inline: var(--ts-space-1-5);
	border-radius: var(--ts-radius-sm);
	background: var(--ts-primary-soft);
	color: var(--ts-text-emphasis);
	font-weight: 500;
}

.template-board__reply-quote {
	margin: 0;
	padding-inline-start: var(--ts-space-2-5);
	border-inline-start: 2px solid var(--ts-border);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}

.template-board__msg-actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-1);
}

.template-board__composer-wrap {
	position: relative;
	display: grid;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-4) var(--ts-space-4);
}

.template-board__composer {
	max-inline-size: none;
	margin-block-end: 0;
}

.template-board__reply-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-3);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

.template-board__mention-name {
	font-weight: 500;
	color: var(--ts-text-emphasis);
}

.template-board__mention-meta {
	margin-inline-start: auto;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

.template-board__work {
	display: grid;
	gap: var(--ts-space-4);
	min-inline-size: 0;
}

.template-board__work-stack,
.template-board__pane-runs {
	display: grid;
	gap: var(--ts-space-3);
	min-inline-size: 0;
}

.template-board__pane-run {
	display: grid;
	gap: var(--ts-space-1-5);
	min-inline-size: 0;
}

.template-board__timeline-trigger {
	justify-self: start;
}

[data-slot="dialog-content"].template-board__sheet {
	inset-block: auto 0;
	inset-inline: 0;
	inline-size: 100%;
	max-block-size: 86dvb;
	gap: 0;
	padding: 0;
	translate: none;
	border-end-start-radius: 0;
	border-end-end-radius: 0;
	background: var(--ts-surface-elevated);
}

.template-board__sheet::before {
	content: "";
	justify-self: center;
	inline-size: var(--ts-space-10);
	block-size: var(--ts-space-1);
	margin-block-start: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-border-strong);
}

.template-board__sheet-body {
	display: grid;
	gap: var(--ts-space-4);
	padding: var(--ts-space-3) var(--ts-space-4) max(var(--ts-space-5), env(safe-area-inset-bottom));
	overflow-y: auto;
}

.template-board__sheet-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding-block-end: var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
}

.template-board__sheet-head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}

.template-board__sheet-subtitle {
	margin: var(--ts-space-0-5) 0 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

@media (max-width: 47.5rem) {
	.template-board__log {
		padding: var(--ts-space-4);
	}
}
```

## Layout and responsive behavior

- Desktop (`>= 1024px`): two-column grid (`minmax(0, 1fr) minmax(20rem, 25rem)`) placing the thread beside the Live work pane; message prose caps at `66ch` (`templates/team-board/team-board.css`).
- Below `1024px`, `templates/team-board/team-board.css` uses a single-column grid (`minmax(0, 1fr)`), and `templates/team-board/TeamBoard.tsx` switches between Thread and Live work with a `SegmentedControl`; opening a run's Timeline shows a bottom-sheet `Dialog`. The phone timeline sheet (`.template-board__sheet`) intentionally sets `background: var(--ts-surface-elevated)` instead of `Dialog`'s default `--ts-panel`, matching the approved Team board comp so the sheet lifts above the page surface. The separate viewport query at `<= 47.5rem` (`760px`) only reduces log padding to `--ts-space-4` (`templates/team-board/team-board.css`).

## Motion

Only the active running `Squadmate` animates (one performer at a time, PLAN.md D33). Buttons use `--ts-duration-press` (100 ms); the `@mention` `Menu` and mobile timeline `Dialog` enter with `--ts-duration-enter` (240 ms). Under `prefers-reduced-motion: reduce`, squadmates stay still, waterfall growth stops and transitions fade.

## What it shows

A transport-agnostic collaborative workspace wrapped in `AppShell` where people and squadmates share one live thread beside a Live work pane containing a `RunWaterfall` timeline, attention `AgentRun` cards and a chronological `Timeline`. Follows the [Team board layout](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#47-team-board).

## Files

- `TeamBoard.tsx` — Renders `TeamBoard`, `TeamBoardProps`, plain-data types and `createTeamBoardSampleData`; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `team-board.css` — Split thread and live-work grid, message layout, `66ch` message measure, phone switcher and timeline bottom-sheet styles; stylesheet, not a client file.

## Copy it

Copy `templates/team-board/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `TeamBoard` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./team-board.css";
```

## Data

Sample English and Arabic board data lives in `templates/team-board/TeamBoard.tsx` (`createTeamBoardSampleData`). `TeamBoard` is transport-agnostic and accepts plain data via `TeamBoardProps`:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `links`: `AppShellProps["links"]` for workspace navigation routes.
- `title`: `string` (optional; defaults to `"Team board"` in English and `"لوحة الفريق"` in Arabic).
- `subtitle`: `string` (optional; defaults to `"Order fulfillment and background jobs in one thread."` in English and `"تنفيذ الطلبات ومهام الخلفية في محادثة واحدة."` in Arabic).
- `threadTitle`: `string` (optional; defaults to `"Order fulfillment"` in English and `"تنفيذ الطلبات"` in Arabic).
- `members`: `readonly TeamBoardMember[]` (people and squadmates with presence status).
- `messages`: `readonly TeamBoardMessage[]` (messages with optional `invokedBy`, reactions and inline `AgentRun`).
- `runs`: `readonly TeamBoardRun[]` (attention runs with timeline events).
- `jobs`: `readonly TeamBoardJob[]` (multi-lane `RunWaterfall` jobs).
- Action callbacks: `onPost`, `onReply`, `onReact`, `onMention`, `onRunAction`, `onJobAction` and `onBoardRules`.

When sample data is used, action notices appear in an isolated `ToastRegion`; when host data is supplied, the host reports outcomes. `onPost` receives distinct member IDs chosen from the mention menu in `mentions`.

## Layout

- Desktop (`>= 1024px`): two-column grid (`minmax(0, 1fr) minmax(20rem, 25rem)`) placing the thread beside the Live work pane; message prose caps at `66ch` (`templates/team-board/team-board.css`).
- Below `1024px`, `templates/team-board/team-board.css` uses a single-column grid (`minmax(0, 1fr)`), and `templates/team-board/TeamBoard.tsx` switches between Thread and Live work with a `SegmentedControl`; opening a run's Timeline shows a bottom-sheet `Dialog`. The phone timeline sheet (`.template-board__sheet`) intentionally sets `background: var(--ts-surface-elevated)` instead of `Dialog`'s default `--ts-panel`, matching the approved Team board comp so the sheet lifts above the page surface. The separate viewport query at `<= 47.5rem` (`760px`) only reduces log padding to `--ts-space-4` (`templates/team-board/team-board.css`).

## Motion and reduced motion

Only the active running `Squadmate` animates (one performer at a time, PLAN.md D33). Buttons use `--ts-duration-press` (100 ms); the `@mention` `Menu` and mobile timeline `Dialog` enter with `--ts-duration-enter` (240 ms). Under `prefers-reduced-motion: reduce`, squadmates stay still, waterfall growth stops and transitions fade.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The `Sidebar`, thread alignment, `RunWaterfall` time axis, directional icons and Arabic-Indic numbers mirror automatically.

## Accessibility

- `ChatLog` is keyboard-focusable (`tabIndex={0}`) for scrolling; sample notices announce through `ToastRegion`.
- Typing `@` or pressing the `@` button opens the library `Menu`: use ArrowDown/ArrowUp to move, Enter to insert and Escape to close; selecting a member returns focus to the composer after the inserted mention and space.
- `RunWaterfall` supports arrow navigation, ArrowRight/ArrowLeft (mirrored in RTL) to unfold and fold nested steps, Enter/Space to open step details and Escape to close them.
- `Timeline` supports arrow navigation; on phones, Escape closes the timeline bottom sheet and returns focus to the trigger.
