import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	AlertBanner,
	Badge,
	Button,
	Card,
	Kbd,
	KbdGroup,
	Meter,
	Skeleton,
	SkeletonResolve,
	Squadmate,
} from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

export function MeterPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [quota, setQuota] = useState(42);
	const steps = [42, 78, 96];

	return (
		<div className="gallery component-list">
			<section className="component-list" aria-label={ar ? "أمثلة المقياس" : "Meter examples"}>
				<Card title={ar ? "العتبات والنغمات" : "Thresholds and tone override"}>
					<div className="component-list">
						<Meter
							label={ar ? "الالتزام بتوصيل اليوم نفسه" : "Same-day SLA compliance"}
							value={94}
							low={60}
							high={90}
							optimum={95}
							note={ar ? "ضمن الهدف · مثالي ≥ ٩٠٪" : "On target · optimum ≥ 90%"}
							locale={locale}
						/>
						<Meter
							label={ar ? "سعة مركز الرياض" : "Riyadh hub capacity"}
							value={78}
							high={75}
							optimum={40}
							note={ar ? "قريب من الحد · حد مرتفع ٧٥٪" : "Near limit · high 75%"}
							locale={locale}
						/>
						<Meter
							label={ar ? "ميزانية الاسترداد اليومية" : "Daily refund budget"}
							value={96}
							low={50}
							high={80}
							optimum={25}
							note={ar ? "يتطلب مراجعة المالك · فوق الحد المرتفع" : "Requires owner review · above high"}
							locale={locale}
						/>
						<Meter
							label={ar ? "حصة واجهة البرمجة الشهرية" : "Monthly API quota"}
							value={quota}
							tone="neutral"
							note={ar ? "تجاوز النغمة: neutral" : "Tone override: neutral"}
							locale={locale}
						/>
						<div className="component-example">
							<Button
								variant="soft"
								size="sm"
								onClick={() => setQuota((current) => steps[(steps.indexOf(current) + 1) % steps.length] ?? 42)}
							>
								{ar ? "تحديث الحصة" : "Cycle quota"}
							</Button>
						</div>
					</div>
				</Card>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function SkeletonPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [loading, setLoading] = useState(true);

	return (
		<div className="gallery component-list">
			<section className="component-list" aria-label={ar ? "أمثلة الهيكل المؤقت" : "Skeleton examples"}>
				<Card title={ar ? "قوالب التحميل" : "Loading placeholders"}>
					<div className="component-list">
						<div className="component-example">
							<Skeleton variant="circle" />
							<div style={{ flex: 1, minInlineSize: 0, display: "grid", gap: "var(--ts-space-1-5)" }}>
								<Skeleton variant="title" />
								<Skeleton variant="text" width="88%" />
							</div>
						</div>
						<Skeleton variant="text" lines={2} label={ar ? "جاري تحميل الطلبات" : "Loading orders"} />
					</div>
				</Card>
				<Card title={ar ? "ظهور المحتوى" : "Content resolve"}>
					<div className="component-list">
						<SkeletonResolve
							loading={loading}
							label={ar ? "جاري تحميل الطلب #1044" : "Loading order #1044"}
							fallback={
								<div className="component-example">
									<Skeleton variant="circle" />
									<div style={{ flex: 1, minInlineSize: 0, display: "grid", gap: "var(--ts-space-1-5)" }}>
										<Skeleton variant="title" />
										<Skeleton variant="text" width="82%" />
									</div>
								</div>
							}
						>
							<div className="component-example">
								<Squadmate agent="giza" state="done" size={36} locale={locale} />
								<div style={{ flex: 1, minInlineSize: 0, display: "grid", gap: "var(--ts-space-0-5)" }}>
									<strong>{ar ? "الطلب #1044 · يوسف ناصر" : "Order #1044 · Yousef Nasser"}</strong>
									<span>
										{ar ? "جهّزه الجيزة · جاهز لمندوب الرياض" : "Packed by Giza · Ready for Riyadh courier"}
									</span>
								</div>
								<Badge tone="success">{ar ? "مدفوع" : "Paid"}</Badge>
							</div>
						</SkeletonResolve>
						<div className="component-example">
							<Button variant="soft" size="sm" onClick={() => setLoading((current) => !current)}>
								{loading ? (ar ? "إظهار المحتوى" : "Resolve content") : ar ? "إعادة التحميل" : "Show loading"}
							</Button>
						</div>
					</div>
				</Card>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function KbdPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";

	return (
		<div className="gallery component-list">
			<section className="component-list" aria-label={ar ? "أمثلة مفاتيح الاختصار" : "Kbd examples"}>
				<Card title={ar ? "مفاتيح مفردة ومركّبة" : "Single keys and combinations"}>
					<div className="component-example">
						<Kbd>Esc</Kbd>
						<Kbd>Enter</Kbd>
						<KbdGroup aria-label={ar ? "البحث في الطلبات" : "Search orders"}>
							<Kbd>⌘</Kbd>
							<Kbd>K</Kbd>
						</KbdGroup>
						<KbdGroup aria-label={ar ? "لوحة الأوامر" : "Command palette"}>
							<Kbd>⇧</Kbd>
							<Kbd>⌘</Kbd>
							<Kbd>P</Kbd>
						</KbdGroup>
					</div>
				</Card>
				<Card title={ar ? "داخل التلميحات" : "Inside hints"}>
					<div className="component-list">
						<div className="component-example" style={{ justifyContent: "space-between", inlineSize: "100%" }}>
							<span>{ar ? "البحث في الطلبات" : "Search orders"}</span>
							<KbdGroup>
								<Kbd>⌘</Kbd>
								<Kbd>K</Kbd>
							</KbdGroup>
						</div>
						<div className="component-example" style={{ justifyContent: "space-between", inlineSize: "100%" }}>
							<span>{ar ? "اعتماد المحدد" : "Approve selected"}</span>
							<KbdGroup>
								<Kbd>⌘</Kbd>
								<Kbd>↵</Kbd>
							</KbdGroup>
						</div>
						<div className="component-example" style={{ justifyContent: "space-between", inlineSize: "100%" }}>
							<span>{ar ? "إغلاق الدرج" : "Close drawer"}</span>
							<Kbd>Esc</Kbd>
						</div>
					</div>
				</Card>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function AlertBannerPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [resetKey, setResetKey] = useState(0);
	const [dismissedCount, setDismissedCount] = useState(0);
	const [actions, setActions] = useState<unknown[]>([]);

	return (
		<div className="gallery component-list">
			<section className="component-list" aria-label={ar ? "أمثلة شريط التنبيه" : "AlertBanner examples"}>
				<Card title={ar ? "النغمات الأربع والإغلاق" : "Four tones and dismiss"}>
					<div className="component-list" key={resetKey}>
						<AlertBanner
							tone="info"
							locale={locale}
							title={ar ? "مزامنة مجدولة مع شركة الشحن" : "Scheduled carrier sync"}
							description={
								ar
									? "سيحدّث بيزا أرقام تتبع الرياض الساعة ١٨:٠٠."
									: "Pisa will refresh Riyadh tracking numbers at 18:00."
							}
							action={
								<Button variant="soft" size="sm">
									{ar ? "عرض الجدول" : "View schedule"}
								</Button>
							}
							dismissible
							onDismiss={() => setDismissedCount((count) => count + 1)}
						/>
						<AlertBanner
							tone="success"
							locale={locale}
							title={ar ? "تم تصدير دفعة فواتير الضريبة" : "VAT batch exported"}
							description={
								ar
									? "أنشأ زيورخ ١٢٨ فاتورة PDF متوافقة لشهر نوفمبر."
									: "Zurich generated 128 compliant PDF invoices for November."
							}
							action={
								<Button variant="soft" size="sm">
									{ar ? "تنزيل" : "Download"}
								</Button>
							}
							dismissible
							onDismiss={() => setDismissedCount((count) => count + 1)}
						/>
						<AlertBanner
							tone="warning"
							locale={locale}
							title={ar ? "انخفاض مخزون الأكواب الفخارية" : "Low stock on stoneware mugs"}
							description={
								ar
									? "يفيد الجيزة ببقاء ٦ قطع فقط في مركز شمال الرياض."
									: "Giza reports 6 units remaining at Riyadh North Hub."
							}
							action={
								<Button variant="soft" size="sm">
									{ar ? "إعادة التخزين" : "Restock"}
								</Button>
							}
							dismissible
							onDismiss={() => setDismissedCount((count) => count + 1)}
						/>
						<AlertBanner
							tone="danger"
							locale={locale}
							title={ar ? "استرداد بانتظار موافقتك" : "Refund awaiting your approval"}
							description={
								ar
									? "الطلب #1044 (٧٧٩٫٧٠ ر.س.) متوقف حتى يؤكد مو."
									: "Order #1044 (SAR 779.70) is paused until Moe confirms."
							}
							action={
								<Button variant="soft" size="sm">
									{ar ? "مراجعة الاسترداد" : "Review refund"}
								</Button>
							}
						/>
						{dismissedCount > 0 ? (
							<div className="component-example">
								<Button
									variant="soft"
									size="sm"
									onClick={() => {
										setDismissedCount(0);
										setResetKey((value) => value + 1);
									}}
								>
									{ar ? "إعادة عرض التنبيهات" : "Restore banners"}
								</Button>
							</div>
						) : null}
					</div>
				</Card>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer
					stream={stream}
					locale={locale}
					onAction={(event) => setActions((sent) => [...sent, event])}
				/>
				<output aria-label={ar ? "إجراءات التنبيه" : "Banner actions"}>{JSON.stringify(actions)}</output>
			</section>
		</div>
	);
}
