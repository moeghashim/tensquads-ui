"use client";

import { AgentRun } from "@tensquads/ui/react";
import { useState } from "react";

export function dispatch(ar: boolean, done = false) {
	return {
		title: ar ? "تجهيز الطلب للشحن" : "Prepare order for shipping",
		steps: [
			{ id: "payment", label: ar ? "التحقق من الدفع" : "Verify payment", status: "done" },
			{ id: "stock", label: ar ? "تأكيد توفر المنتجات" : "Confirm stock", status: "done" },
			{ id: "label", label: ar ? "إرفاق بوليصة الشحن" : "Attach shipping label", status: done ? "done" : "active" },
		],
		action: { name: "attach", label: ar ? "إرفاق البوليصة" : "Attach label", icon: "none" },
	} as const;
}

export function FinishStep({ locale = "en" }: { locale?: "en" | "ar" }) {
	const ar = locale === "ar";
	const [done, setDone] = useState(false);
	const { title, steps, action } = dispatch(ar, done);
	return (
		<>
			<AgentRun
				agent="kyoto"
				locale={locale}
				title={title}
				state={done ? "done" : "working"}
				steps={steps}
				action={{ ...action, disabled: done, onClick: () => setDone(true) }}
			/>
			<p role="status" aria-live="polite">
				{done
					? ar
						? "تم إرفاق البوليصة واكتملت المهمة."
						: "Label attached. Run complete."
					: ar
						? "اكتملت خطوتان من ٣."
						: "2 of 3 steps complete."}
			</p>
		</>
	);
}
