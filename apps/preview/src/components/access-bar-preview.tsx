import { useState } from "react";
import { AccessBar, type AccessBarMode } from "../../../../packages/ui/src/react/AccessBar/AccessBar";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import { StatTile } from "../../../../packages/ui/src/react/StatTile/StatTile";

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
		workspace: "Owner workspace",
		orders: "Orders today",
		sales: "Sales today",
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
		again: "الاستعراض مرة أخرى",
		workspace: "مساحة عمل المالك",
		orders: "طلبات اليوم",
		sales: "مبيعات اليوم",
	},
};

const viewport = { display: "block", maxBlockSize: "24rem", overflow: "auto" } as const;
const workspace = {
	display: "grid",
	gap: "var(--ts-space-4)",
	padding: "var(--ts-space-4)",
	background: "var(--ts-canvas)",
} as const;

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
		// A short viewport of its own, so that the bar sticks while the workspace scrolls.
		// biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be keyboard focusable
		<section className="component-list" aria-label={t.workspace} tabIndex={0} style={viewport}>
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
				<div style={workspace}>
					<Card title={t.title}>
						<p style={{ marginBlockStart: 0 }}>{t.body}</p>
						{mode === "view" && <p>{t.viewing}</p>}
						<Button disabled={mode === "view" || approved} onClick={() => setApproved(true)}>
							{approved ? t.approved : t.approve}
						</Button>
					</Card>
					<StatTile label={t.orders} value={locale === "ar" ? "٤٢" : "42"} />
					<StatTile label={t.sales} value={locale === "ar" ? "١٬٣١٠ US$" : "$1,310"} />
				</div>
			</AccessBar>
		</section>
	);
}
