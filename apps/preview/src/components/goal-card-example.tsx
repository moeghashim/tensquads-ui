import { TensquadsRenderer } from "@tensquads/ui/openui";
import { GoalCard, type GoalCardSubGoal } from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

function initialBlockedSubGoals(ar: boolean): GoalCardSubGoal[] {
	return ar
		? [
				{ id: "s1", label: "مطابقة ٤ دفعات تسوية مدى", progress: 1 },
				{ id: "s2", label: "التحقق من إيداعات الدفع عند الاستلام", progress: 1 },
				{ id: "s3", label: "معالجة فرق الرسوم في الدفعة MADA-1128", progress: 0.45 },
				{ id: "s4", label: "تصدير ملخص ضريبة القيمة المضافة لمو", progress: 0 },
			]
		: [
				{ id: "s1", label: "Match 4 Mada payout batches", progress: 1 },
				{ id: "s2", label: "Verify Aramex COD deposits", progress: 1 },
				{ id: "s3", label: "Reconcile fee variance on batch MADA-1128", progress: 0.45 },
				{ id: "s4", label: "Export VAT summary for Moe", progress: 0 },
			];
}

export function GoalCardExample({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [subGoals, setSubGoals] = useState<GoalCardSubGoal[]>(() => initialBlockedSubGoals(ar));
	const [status, setStatus] = useState<string | null>(null);

	return (
		<div className="goal-card-preview">
			<div className="goal-card-preview__grid">
				<GoalCard
					agent="zurich"
					due={ar ? "٣٠ نوفمبر" : "Nov 30"}
					goal={ar ? "إقفال تسويات مدى لشهر نوفمبر" : "Close November Mada settlements"}
					locale={locale}
					subGoals={subGoals}
					nextStep={ar ? "ترحيل قيد التسوية بقيمة ١٬٤٢٠٫٠٠ ر.س." : "Post journal adjustment for SAR 1,420.00"}
					blockers={[
						{
							id: "b1",
							title: ar ? "بانتظار موافقة مو على فرق الرسوم" : "Waiting on Moe to approve variance",
							detail: ar
								? "الطلب APR-208 يتجاوز حد الاعتماد التلقائي لزيورخ."
								: "Approval #APR-208 exceeds Zurich's auto-post limit.",
						},
					]}
					onRunNow={async (step) => {
						await new Promise((resolve) => setTimeout(resolve, 60));
						setSubGoals((prev) => prev.map((s) => (s.id === "s3" ? { ...s, progress: 1 } : s)));
						setStatus(ar ? `تم تشغيل: ${step.label}` : `Ran: ${step.label}`);
					}}
					onSkip={(step) => {
						setStatus(ar ? `تم تخطي: ${step.label}` : `Skipped: ${step.label}`);
					}}
					onResolve={async (blocker) => {
						await new Promise((resolve) => setTimeout(resolve, 40));
						setStatus(ar ? `تمت مراجعة: ${blocker.title}` : `Resolved: ${blocker.title}`);
					}}
				/>

				<GoalCard
					agent="giza"
					due={ar ? "٢ ديسمبر" : "Dec 2"}
					goal={ar ? "مزامنة مخزون كتالوج الشتاء" : "Sync winter catalog stock"}
					locale={locale}
					subGoals={
						ar
							? [
									{ id: "g1", label: "جرد رفوف مستودع الرياض", progress: 1 },
									{ id: "g2", label: "جرد رفوف مستودع جدة", progress: 1 },
									{ id: "g3", label: "تحديث كميات المخزون في سلة", progress: 1 },
									{ id: "g4", label: "نشر تنبيهات انخفاض المخزون", progress: 0.3 },
								]
							: [
									{ id: "g1", label: "Count Riyadh warehouse shelves", progress: 1 },
									{ id: "g2", label: "Count Jeddah warehouse shelves", progress: 1 },
									{ id: "g3", label: "Update Salla stock quantities", progress: 1 },
									{ id: "g4", label: "Publish low-stock alerts", progress: 0.3 },
								]
					}
					nextStep={ar ? "إرسال قائمة النواقص لـ ٩ أصناف" : "Send low-stock list for 9 SKUs"}
					onRunNow={async (step) => {
						setStatus(ar ? `تم تشغيل: ${step.label}` : `Ran: ${step.label}`);
					}}
				/>

				<GoalCard
					agent="rio"
					due={ar ? "٢٨ نوفمبر" : "Nov 28"}
					goal={ar ? "تحديث نصوص المنتجات ثنائية اللغة" : "Refresh bilingual product copy"}
					locale={locale}
					subGoals={
						ar
							? [
									{ id: "r1", label: "مراجعة ٤٠ صفحة منتج", progress: 1 },
									{ id: "r2", label: "صياغة الأوصاف بالعربية والإنجليزية", progress: 1 },
									{ id: "r3", label: "نشر النصوص المعتمدة في مساحة عمل المتجر", progress: 1 },
								]
							: [
									{ id: "r1", label: "Audit 40 product pages", progress: 1 },
									{ id: "r2", label: "Draft Arabic and English descriptions", progress: 1 },
									{ id: "r3", label: "Publish approved copy to Store workspace", progress: 1 },
								]
					}
					completedText={
						ar ? "اكتملت الأهداف الفرعية الثلاثة · راجعها مو" : "All 3 sub-goals completed · Reviewed by Moe"
					}
				/>
			</div>
			{status && <p role="status">{status}</p>}
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
