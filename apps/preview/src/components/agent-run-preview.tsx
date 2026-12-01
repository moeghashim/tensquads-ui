import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	AgentRun,
	type AgentRunState,
	type AgentRunStep,
	Avatar,
	Button,
	Card,
	ChatAssistantMessage,
} from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

export function AgentRunPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [workingState, setWorkingState] = useState<AgentRunState>("working");
	const [completedCount, setCompletedCount] = useState(2);
	const [lastAction, setLastAction] = useState<string | null>(null);
	const [openuiAction, setOpenuiAction] = useState<string | null>(null);

	const baseLabels = ar
		? [
				"التحقّق من تحصيل الدفع للطلب #1044",
				"تأكيد توفر ٤ قطع في مستودع الرياض",
				"طلب بوليصة شحن سريع من أرامكس",
				"إرفاق البوليصة بالطلب #1044",
				"إرسال رابط التتبع إلى العميل",
			]
		: [
				"Verify payment capture for #1044",
				"Confirm 4 units in Riyadh warehouse",
				"Request Aramex express waybill",
				"Attach waybill to order #1044",
				"Send tracking link to customer",
			];

	const workingSteps: AgentRunStep[] = baseLabels.map((label, index) => {
		if (index < completedCount) return { id: `step-${index}`, label, status: "done" };
		if (index === completedCount) {
			return {
				id: `step-${index}`,
				label,
				status: workingState === "paused" ? "paused" : "active",
			};
		}
		return { id: `step-${index}`, label, status: "pending" };
	});

	const tickStep = () => {
		setWorkingState("working");
		setCompletedCount((prev) => (prev >= baseLabels.length ? 1 : prev + 1));
	};

	return (
		<div className="gallery component-list">
			<Card title={ar ? "حالات AgentRun الأربعة" : "AgentRun states"}>
				<div className="component-list">
					<div className="component-example">
						<Button variant="soft" size="sm" onClick={tickStep}>
							{ar ? "إكمال الخطوة التالية" : "Complete next step"}
						</Button>
						{lastAction && (
							<span role="status" className="ts-agent-run__agent">
								{lastAction}
							</span>
						)}
					</div>

					<AgentRun
						agent="pisa"
						title={ar ? "تجهيز الشحن السريع" : "Prepare express dispatch"}
						state={completedCount >= baseLabels.length ? "done" : workingState}
						elapsed={ar ? "٠٠:١٨" : "00:18"}
						steps={workingSteps}
						locale={locale}
						action={
							completedCount >= baseLabels.length
								? {
										label: ar ? "إرسال" : "Ship",
										name: "ship",
										onClick: () => setLastAction(ar ? "تم إرسال الشحنة." : "Shipment shipped."),
									}
								: workingState === "working"
									? {
											label: ar ? "إيقاف مؤقت" : "Pause",
											name: "pause",
											onClick: () => {
												setWorkingState("paused");
												setLastAction(ar ? "تم إيقاف المهمة مؤقتًا." : "Run paused.");
											},
										}
									: {
											label: ar ? "متابعة" : "Resume",
											name: "resume",
											onClick: () => {
												setWorkingState("working");
												setLastAction(ar ? "تمت متابعة المهمة." : "Run resumed.");
											},
										}
						}
					/>

					<AgentRun
						agent="zurich"
						title={ar ? "مطابقة دفعة تسوية مدى" : "Reconcile Mada settlement batch"}
						state="paused"
						elapsed={ar ? "٠١:٢٤" : "01:24"}
						note={ar ? "بانتظار تأكيد مو لصرف مبلغ ١٤٬٢٨٠ ر.س." : "Waiting for Moe to confirm SAR 14,280 payout."}
						steps={
							ar
								? [
										{ id: "match", label: "مطابقة ٣٨ طلبًا محصّلًا", status: "done" },
										{ id: "confirm", label: "تأكيد حد صرف التسوية", status: "paused" },
									]
								: [
										{ id: "match", label: "Match 38 captured orders", status: "done" },
										{ id: "confirm", label: "Confirm settlement payout threshold", status: "paused" },
									]
						}
						locale={locale}
						action={{
							label: ar ? "متابعة" : "Resume",
							name: "resume",
							onClick: () => setLastAction(ar ? "تمت متابعة تسوية مدى." : "Resumed Mada reconciliation."),
						}}
					/>

					<AgentRun
						agent="kyoto"
						title={ar ? "إعداد رسالة تأكيد الشحن" : "Draft dispatch confirmation"}
						state="done"
						elapsed={ar ? "٠٠:١١" : "00:11"}
						steps={
							ar
								? [
										{ id: "read", label: "قراءة محادثة العميل للطلب #1044", status: "done" },
										{ id: "wrap", label: "التأكّد من عدم طلب تغليف هدية", status: "done" },
										{ id: "receipt", label: "تجهيز الإيصال بالعربية والإنجليزية", status: "done" },
									]
								: [
										{ id: "read", label: "Read customer thread for #1044", status: "done" },
										{ id: "wrap", label: "Confirm no gift wrap requested", status: "done" },
										{ id: "receipt", label: "Prepare English and Arabic receipt", status: "done" },
									]
						}
						locale={locale}
						action={{
							label: ar ? "إرسال" : "Ship",
							name: "ship",
							onClick: () => setLastAction(ar ? "تم إرسال تأكيد الشحن." : "Dispatch confirmation shipped."),
						}}
						secondaryAction={{
							label: ar ? "عرض المسودة" : "View draft",
							name: "view_draft",
							onClick: () => setLastAction(ar ? "تم فتح المسودة." : "Opened draft confirmation."),
						}}
					/>

					<AgentRun
						agent="giza"
						title={ar ? "مزامنة مخزون مستودع الرياض" : "Sync Riyadh warehouse stock"}
						state="failed"
						elapsed={ar ? "٠٠:٤٢" : "00:42"}
						error={
							ar
								? "انتهت مهلة الاتصال بالمستودع للصنف SKU-4412 (504)."
								: "Warehouse connector timed out on SKU-4412 (504)."
						}
						steps={
							ar
								? [
										{ id: "fetch", label: "جلب فروقات المخزون لـ ٢٤ صنفًا", status: "done" },
										{ id: "lock", label: "حجز المخزون للصنف SKU-4412", status: "failed" },
									]
								: [
										{ id: "fetch", label: "Fetch stock delta for 24 SKUs", status: "done" },
										{ id: "lock", label: "Push inventory lock for SKU-4412", status: "failed" },
									]
						}
						locale={locale}
						action={{
							label: ar ? "إعادة المحاولة" : "Retry",
							name: "retry",
							onClick: () => setLastAction(ar ? "جارٍ إعادة مزامنة المخزون." : "Retrying stock sync."),
						}}
					/>
				</div>
			</Card>

			<Card title={ar ? "نسب الرسالة في المحادثة" : "Message attribution in Chat"}>
				<ChatAssistantMessage
					avatar={<Avatar squadmate="pisa" state="running" presence="online" locale={locale} />}
					author={ar ? "بيزا" : "Pisa"}
					invokedBy={ar ? "مو" : "Moe"}
					timestamp={ar ? "٠٩:٤٢" : "09:42"}
					locale={locale}
					run={
						<AgentRun
							agent="pisa"
							title={ar ? "تجهيز الشحن السريع" : "Prepare express dispatch"}
							state="working"
							elapsed={ar ? "٠٠:١٨" : "00:18"}
							compact
							locale={locale}
							steps={workingSteps.slice(0, 3)}
						/>
					}
				>
					{ar
						? "جارٍ التحقّق من مخزون الرياض للطلب #1044 وطلب بوليصة الشحن السريع."
						: "Checking Riyadh stock for order #1044 and requesting the express courier waybill."}
				</ChatAssistantMessage>
			</Card>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer
					stream={stream}
					locale={locale}
					onAction={(event) =>
						setOpenuiAction(
							ar
								? `تم تسجيل إجراء OpenUI: ${event.humanFriendlyMessage}`
								: `OpenUI action: ${event.humanFriendlyMessage}`,
						)
					}
				/>
				{openuiAction && (
					<p role="status" className="ts-agent-run__agent">
						{openuiAction}
					</p>
				)}
			</section>
		</div>
	);
}
