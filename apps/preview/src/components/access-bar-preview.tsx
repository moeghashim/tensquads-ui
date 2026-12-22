import { useState } from "react";
import { AccessBar, type AccessBarMode } from "../../../../packages/ui/src/react/AccessBar/AccessBar";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { Card } from "../../../../packages/ui/src/react/Card/Card";

const copy = {
	en: {
		store: "Harbor Grill",
		owner: "Daniel Reyes",
		title: "Needs your approval",
		body: "Refund order 2198. One dish was missing.",
		approve: "Approve",
		viewing: "You are viewing only. Allow changes to approve.",
		approved: "Approved",
		left: "You left the store.",
		again: "View again",
	},
	ar: {
		store: "مشوى المرفأ",
		owner: "دانيال رييس",
		title: "بانتظار موافقتك",
		body: "ردّ مبلغ الطلب رقم ٢١٩٨ بسبب طبق ناقص.",
		approve: "موافقة",
		viewing: "هذا عرض فقط. الموافقة تتطلب السماح بالتعديل.",
		approved: "تمت الموافقة",
		left: "خرجت من المتجر.",
		again: "العرض مرة أخرى",
	},
};

/** A visit of one hour. The host owns the mode; the server of a real app must enforce it. */
export function AccessBarPreview({ locale }: { locale: "en" | "ar" }) {
	const t = copy[locale];
	const [endsAt, setEndsAt] = useState(() => Date.now() + 3_600_000);
	const [mode, setMode] = useState<AccessBarMode>("view");
	const [open, setOpen] = useState(true);
	const [approved, setApproved] = useState(false);

	if (!open) {
		return (
			<div className="component-list">
				<p>{t.left}</p>
				<Button
					variant="soft"
					onClick={() => {
						setEndsAt(Date.now() + 3_600_000);
						setMode("view");
						setApproved(false);
						setOpen(true);
					}}
				>
					{t.again}
				</Button>
			</div>
		);
	}

	return (
		<div className="component-list">
			<AccessBar
				locale={locale}
				store={t.store}
				owner={t.owner}
				mode={mode}
				endsAt={endsAt}
				onRequestChanges={() => setMode("edit")}
				onLeave={() => setOpen(false)}
				onExpire={() => setOpen(false)}
			>
				<div style={{ padding: "var(--ts-space-4)", background: "var(--ts-canvas)" }}>
					<Card title={t.title}>
						<p>{t.body}</p>
						{mode === "view" && <p>{t.viewing}</p>}
						<Button disabled={mode === "view" || approved} onClick={() => setApproved(true)}>
							{approved ? t.approved : t.approve}
						</Button>
					</Card>
				</div>
			</AccessBar>
		</div>
	);
}
