import { useState } from "react";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import { DataTable, type DataTableSort, StatusCell } from "../../../../packages/ui/src/react/DataTable/DataTable";

const stores = [
	{ id: "harbor", en: "Harbor Grill", ar: "مشوى المرفأ", sales: 29180, orders: 894, errors: 3 },
	{ id: "cedar", en: "Cedar Bakery", ar: "مخبز الأرز", sales: 12450, orders: 412, errors: 0 },
	{ id: "amber", en: "Amber Perfumes", ar: "عطور العنبر", sales: 41020, orders: 1203, errors: 1 },
];

const copy = {
	en: {
		title: "Stores",
		store: "Store",
		status: "Status",
		sales: "Sales this month",
		orders: "Orders this month",
		errors: "Errors this week",
		updated: "Last order received",
		recent: "5 minutes ago",
		action: "Action",
		open: "Open",
		openName: "Open {store}",
		check: "Check",
		healthy: "Healthy",
	},
	ar: {
		title: "المتاجر",
		store: "المتجر",
		status: "الحالة",
		sales: "مبيعات هذا الشهر",
		orders: "طلبات هذا الشهر",
		errors: "أخطاء هذا الأسبوع",
		updated: "آخر طلب وصل",
		recent: "قبل ٥ دقائق",
		action: "الإجراء",
		open: "فتح",
		openName: "فتح {store}",
		check: "للمراجعة",
		healthy: "سليم",
	},
};

/** The host sorts the rows. The action column stays in view while the table scrolls. */
export function SortableTablePreview({ locale }: { locale: "en" | "ar" }) {
	const t = copy[locale];
	const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const money = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0,
	});
	const [sort, setSort] = useState<DataTableSort>({ key: "sales", direction: "desc" });
	const [selectedId, setSelectedId] = useState("harbor");
	const sorted = [...stores].sort((a, b) => {
		const order =
			sort.key === "store"
				? a[locale].localeCompare(b[locale], locale)
				: a[sort.key as "sales" | "orders" | "errors"] - b[sort.key as "sales" | "orders" | "errors"];
		return sort.direction === "asc" ? order : -order;
	});

	return (
		<Card title={t.title} flush>
			<DataTable
				caption={t.title}
				columns={[
					{ key: "store", label: t.store, sortable: true },
					{ key: "status", label: t.status },
					{ key: "sales", label: t.sales, align: "end", sortable: true },
					{ key: "orders", label: t.orders, align: "end", sortable: true },
					{ key: "errors", label: t.errors, align: "end", sortable: true },
					{ key: "updated", label: t.updated },
					{ key: "action", label: t.action, pinned: "end" },
				]}
				sort={sort}
				onSortChange={setSort}
				selectedId={selectedId}
				onRowSelect={setSelectedId}
				rows={sorted.map((store) => ({
					id: store.id,
					cells: {
						store: store[locale],
						status: (
							<StatusCell
								label={store.errors ? t.check : t.healthy}
								tone={store.errors ? "caution" : "success"}
							/>
						),
						sales: money.format(store.sales),
						orders: number.format(store.orders),
						errors: number.format(store.errors),
						updated: t.recent,
						action: (
							<Button variant="soft" size="sm" aria-label={t.openName.replace("{store}", store[locale])}>
								{t.open}
							</Button>
						),
					},
				}))}
			/>
		</Card>
	);
}
