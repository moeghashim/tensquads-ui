"use client";

import { Button } from "@tensquads/ui/react";
import { useState } from "react";

export function SubmitOnce({ locale = "en" }: { locale?: "en" | "ar" }) {
	const ar = locale === "ar";
	const [count, setCount] = useState(0);
	const [pending, setPending] = useState(false);
	async function submit() {
		setPending(true);
		await new Promise<void>((resolve) => window.setTimeout(resolve, 1500));
		setCount((value) => value + 1);
		setPending(false);
	}
	return (
		<>
			<Button onClick={submit} pendingAnnouncement="">
				{ar ? "إرسال" : "Submit"}
			</Button>
			<p role="status" aria-live="polite">
				{pending
					? ar
						? "جارٍ الإرسال…"
						: "Submitting…"
					: ar
						? `عدد مرات الإرسال: ${count.toLocaleString("ar-EG")}`
						: `Submissions: ${count}`}
			</p>
		</>
	);
}
