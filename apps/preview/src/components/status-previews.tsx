import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	Avatar,
	type AvatarPresence,
	AvatarStack,
	Button,
	Card,
	createToaster,
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger,
	Progress,
	Timeline,
	TimelineConnector,
	TimelineDescription,
	TimelineItem,
	TimelineMarker,
	TimelineTime,
	TimelineTitle,
	ToastRegion,
} from "@tensquads/ui/react";
import { useEffect, useState } from "react";
import type { Locale } from "../state";

const PORTRAIT_SRC = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dfdfdf"/><circle cx="32" cy="25" r="11" fill="#767676"/><path d="M14 58c2-11 10-17 18-17s16 6 18 17" fill="#5d5d5d"/></svg>',
)}`;

export function AvatarPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [presence, setPresence] = useState<AvatarPresence>("online");
	const nextPresence: Record<AvatarPresence, AvatarPresence> = {
		online: "away",
		away: "offline",
		offline: "online",
	};

	return (
		<div className="gallery component-list">
			<Card title={ar ? "الأنواع والأحجام والحضور" : "Variants, sizes, and presence"}>
				<div className="component-list">
					<div className="component-example">
						<Avatar
							src={PORTRAIT_SRC}
							initials={ar ? "مو" : "MG"}
							alt={ar ? "مو" : "Moe Ghashim"}
							size="lg"
							locale={locale}
						/>
						<Avatar squadmate="petra" state="idle" size="lg" locale={locale} />
						<Avatar initials={ar ? "مو" : "MG"} alt={ar ? "مو" : "Moe Ghashim"} size="lg" locale={locale} />
					</div>
					<div className="component-example">
						<Avatar
							initials={ar ? "مو" : "MG"}
							alt={ar ? "مو" : "Moe Ghashim"}
							presence="online"
							locale={locale}
						/>
						<Avatar squadmate="kyoto" state="done" presence="away" locale={locale} />
						<Avatar
							initials={ar ? "ين" : "YN"}
							alt={ar ? "يوسف ناصر" : "Yousef Nasser"}
							presence="offline"
							locale={locale}
						/>
					</div>
					<div className="component-example">
						<Avatar
							initials={ar ? "مو" : "MG"}
							alt={ar ? "مو" : "Moe Ghashim"}
							size="sm"
							presence={presence}
							locale={locale}
						/>
						<Avatar
							initials={ar ? "مو" : "MG"}
							alt={ar ? "مو" : "Moe Ghashim"}
							size="md"
							presence={presence}
							locale={locale}
						/>
						<Avatar
							initials={ar ? "مو" : "MG"}
							alt={ar ? "مو" : "Moe Ghashim"}
							size="lg"
							presence={presence}
							locale={locale}
						/>
						<Button variant="soft" size="sm" onClick={() => setPresence(nextPresence[presence])}>
							{ar ? "تغيير الحضور" : "Cycle presence"}
						</Button>
					</div>
				</div>
			</Card>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function AvatarStackPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const items = [
		{
			id: "moe",
			src: PORTRAIT_SRC,
			initials: ar ? "مو" : "MG",
			alt: ar ? "مو" : "Moe Ghashim",
			presence: "online" as const,
		},
		{
			id: "yousef",
			initials: ar ? "ين" : "YN",
			alt: ar ? "يوسف ناصر" : "Yousef Nasser",
			presence: "online" as const,
		},
		{ id: "petra", squadmate: "petra" as const, state: "idle" as const, presence: "online" as const },
		{ id: "pisa", squadmate: "pisa" as const, state: "running" as const, presence: "away" as const },
		{ id: "kyoto", squadmate: "kyoto" as const, state: "done" as const, presence: "online" as const },
		{ id: "zurich", squadmate: "zurich" as const, state: "blocked" as const, presence: "offline" as const },
	];

	return (
		<div className="gallery component-list">
			<Card title={ar ? "مجموعة متداخلة مع نقطة حضور" : "Overlapping stack with presence"}>
				<div className="component-list">
					<div className="component-example">
						<AvatarStack
							items={items}
							max={4}
							size="md"
							locale={locale}
							aria-label={ar ? "أعضاء الفريق" : "Team members"}
						/>
					</div>
					<div className="component-example">
						<AvatarStack
							items={items.slice(0, 3)}
							overflow={5}
							size="sm"
							locale={locale}
							aria-label={ar ? "الأعضاء المتصلون" : "Online members"}
						/>
					</div>
				</div>
			</Card>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function ProgressPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [value, setValue] = useState(60);

	return (
		<div className="gallery component-list">
			<Card title={ar ? "حالات التقدم" : "Progress states"}>
				<div className="component-list">
					<Progress value={value} locale={locale} label={ar ? "تجهيز الشحن السريع" : "Prepare express dispatch"} />
					<div className="component-example">
						<Button variant="soft" size="sm" onClick={() => setValue((prev) => Math.min(100, prev + 20))}>
							{ar ? "تقدم ٢٠٪" : "Advance 20%"}
						</Button>
						<Button variant="ghost" size="sm" onClick={() => setValue(20)}>
							{ar ? "إعادة ضبط" : "Reset"}
						</Button>
					</div>
					<Progress value={100} tone="success" locale={locale} label={ar ? "مكتمل" : "Complete"} />
					<Progress value={40} tone="danger" locale={locale} label={ar ? "مزامنة المخزون" : "Warehouse sync"} />
					<Progress value={null} locale={locale} label={ar ? "جارٍ الاتصال بالخادم" : "Connecting to server"} />
				</div>
			</Card>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function TimelinePreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const events = ar
		? [
				{
					id: "invoked",
					tone: "default" as const,
					status: "complete" as const,
					title: "بدء المهمة",
					detail: "بيزا عبر مو",
					time: "٠٩:٤٢:٠١",
					dateTime: "2026-12-01T09:42:01",
				},
				{
					id: "verified",
					tone: "success" as const,
					status: "complete" as const,
					title: "تأكيد الدفع",
					detail: "مدى •• ٤٤٢١ محصّل",
					time: "٠٩:٤٢:٠٤",
					dateTime: "2026-12-01T09:42:04",
				},
				{
					id: "retry",
					tone: "warning" as const,
					status: "complete" as const,
					title: "إعادة محاولة الشحن",
					detail: "أُعيدت بعد ثانيتين",
					time: "٠٩:٤٢:١٤",
					dateTime: "2026-12-01T09:42:14",
				},
				{
					id: "waybill",
					tone: "info" as const,
					status: "current" as const,
					title: "إصدار البوليصة",
					detail: "ملصق شحن أرامكس السريع",
					time: "٠٩:٤٢:١٨",
					dateTime: "2026-12-01T09:42:18",
				},
			]
		: [
				{
					id: "invoked",
					tone: "default" as const,
					status: "complete" as const,
					title: "Run invoked",
					detail: "Pisa via Moe",
					time: "09:42:01",
					dateTime: "2026-12-01T09:42:01",
				},
				{
					id: "verified",
					tone: "success" as const,
					status: "complete" as const,
					title: "Payment verified",
					detail: "Mada •• 4421 captured",
					time: "09:42:04",
					dateTime: "2026-12-01T09:42:04",
				},
				{
					id: "retry",
					tone: "warning" as const,
					status: "complete" as const,
					title: "Courier API retry",
					detail: "Retried after 2 s",
					time: "09:42:14",
					dateTime: "2026-12-01T09:42:14",
				},
				{
					id: "waybill",
					tone: "info" as const,
					status: "current" as const,
					title: "Generating waybill",
					detail: "Aramex express label",
					time: "09:42:18",
					dateTime: "2026-12-01T09:42:18",
				},
			];

	const renderTimeline = (label: string) => (
		<Timeline aria-label={label}>
			{events.map((event) => (
				<TimelineItem key={event.id} value={event.id} tone={event.tone} status={event.status}>
					<TimelineMarker />
					<TimelineConnector />
					<TimelineTitle>{event.title}</TimelineTitle>
					<TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
					<TimelineDescription>{event.detail}</TimelineDescription>
				</TimelineItem>
			))}
		</Timeline>
	);

	return (
		<div className="gallery component-list">
			<Card title={ar ? "الخط الزمني للمهمة" : "Run timeline"}>
				<div className="component-list">
					{renderTimeline(ar ? "الخط الزمني للمهمة" : "Run timeline")}
					<div className="component-example">
						<Dialog presentation="sheet">
							<DialogTrigger render={<Button variant="soft" size="sm" />}>
								{ar ? "فتح في لوحة سفلية" : "Open in sheet"}
							</DialogTrigger>
							<DialogBackdrop />
							<DialogContent>
								<DialogTitle>{ar ? "الخط الزمني للمهمة" : "Run timeline"}</DialogTitle>
								{renderTimeline(ar ? "الخط الزمني في اللوحة" : "Run timeline in sheet")}
								<div data-slot="dialog-actions">
									<DialogClose render={<Button variant="soft" size="sm" />}>
										{ar ? "إغلاق" : "Close"}
									</DialogClose>
								</div>
							</DialogContent>
						</Dialog>
					</div>
				</div>
			</Card>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function ToastPreview({ locale }: { locale: Locale }) {
	const ar = locale === "ar";
	const [toaster] = useState(() => createToaster({ duration: 6000 }));
	const [lastAction, setLastAction] = useState("");

	useEffect(() => {
		return () => {
			toaster.dismiss();
		};
	}, [toaster]);

	return (
		<div className="gallery component-list">
			<Card title={ar ? "إشعارات تفاعلية" : "Interactive notices"}>
				<div className="component-list">
					<div className="component-example">
						<Button
							variant="soft"
							size="sm"
							onClick={() =>
								toaster(ar ? "تحديث القاعدة" : "Rule updated", {
									description: ar ? "حُدّد موعد الشحن السريع عند ١٤:٠٠." : "Express cutoff set to 14:00.",
									action: {
										label: ar ? "تراجع" : "Undo",
										onAction: () => setLastAction(ar ? "تم التراجع عن التحديث." : "Rule update undone."),
									},
								})
							}
						>
							{ar ? "إشعار عادي" : "Default notice"}
						</Button>
						<Button
							variant="solid"
							size="sm"
							onClick={() =>
								toaster.success(ar ? "تم إرسال التأكيد" : "Confirmation shipped", {
									description: ar ? "أُرسل للطلب #1044." : "Sent for order #1044.",
									action: {
										label: ar ? "تراجع" : "Undo",
										onAction: () => setLastAction(ar ? "تم التراجع عن الإرسال." : "Shipment undone."),
									},
								})
							}
						>
							{ar ? "نجاح" : "Success"}
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() =>
								toaster.warning(ar ? "توقف المهمة مؤقتًا" : "Run paused", {
									description: ar ? "ينتظر زيورخ تأكيد الصرف." : "Zurich needs payout approval.",
								})
							}
						>
							{ar ? "تحذير" : "Warning"}
						</Button>
						<Button
							variant="danger"
							size="sm"
							onClick={() =>
								toaster.error(ar ? "فشلت مزامنة المخزون" : "Stock sync failed", {
									description: ar ? "انتهت مهلة الاتصال للصنف SKU-4412." : "Connector timeout on SKU-4412.",
								})
							}
						>
							{ar ? "خطأ" : "Error"}
						</Button>
					</div>
					{lastAction ? <p role="status">{lastAction}</p> : null}
				</div>
			</Card>
			<ToastRegion toaster={toaster} locale={locale} />
		</div>
	);
}
