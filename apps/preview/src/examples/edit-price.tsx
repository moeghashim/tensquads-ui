"use client";

import { Button, RecordTable } from "@tensquads/ui/react";
import { useState } from "react";

export function products(ar: boolean) {
	return [
		{ id: "oud", product: ar ? "عود كمبودي" : "Cambodian Oud", price: 890 },
		{ id: "rose", product: ar ? "ورد الطائف" : "Taif Rose", price: 640 },
		{ id: "silk", product: ar ? "عباءة حريرية" : "Silk Abaya", price: 520 },
	];
}

export function EditPrice({ locale = "en" }: { locale?: "en" | "ar" }) {
	const ar = locale === "ar";
	const [rows, setRows] = useState(() => products(ar));
	const [draft, setDraft] = useState<number | null>(null);
	const [failedOnce, setFailedOnce] = useState(false);
	const [saved, setSaved] = useState("");
	const [message, setMessage] = useState("");
	function save(id: string, price: number) {
		setRows((current) => current.map((row) => (row.id === id ? { ...row, price } : row)));
		if (id === "silk") setDraft(null);
		setSaved(id);
		const product = rows.find((row) => row.id === id)?.product;
		const amount = price.toLocaleString(ar ? "ar-EG" : "en-US");
		setMessage(
			ar ? `تم حفظ سعر ${product} محليًا بقيمة ${amount} ر.س.` : `Saved ${product} locally at SAR ${amount}.`,
		);
	}
	return (
		<>
			<RecordTable
				locale={locale}
				aria-label={ar ? "أسعار المنتجات" : "Product prices"}
				selectable={false}
				data={rows.map((row) => (row.id === "silk" && draft !== null ? { ...row, price: draft } : row))}
				getRowId={(row) => row.id}
				defaultActiveCell={{ rowId: "rose", columnId: "price" }}
				columns={[
					{
						id: "product",
						type: "text",
						header: ar ? "المنتج" : "Product",
						accessor: (row) => row.product,
						width: 140,
					},
					{
						id: "price",
						type: "currency",
						header: ar ? "السعر" : "Price",
						currency: "SAR",
						currencyInHeader: true,
						editable: true,
						accessor: (row) => row.price,
						width: 144,
					},
				]}
				cellStatus={saved ? { [`${saved}:price`]: "saved" } : {}}
				onCellCommit={(id, _, value) => {
					if (value === "") {
						if (saved === id) setSaved("");
						setMessage(ar ? "السعر مطلوب." : "Enter a price.");
						return;
					}
					if (id === "silk" && !failedOnce) {
						setFailedOnce(true);
						setDraft(Number(value));
						setSaved("");
						setMessage("");
					} else save(id, Number(value));
				}}
			/>
			<p role="status" aria-live="polite">
				{message}{" "}
				{draft !== null
					? ar
						? `تعذّر حفظ سعر العباءة. المسودة: ${draft.toLocaleString("ar-EG")} ر.س.`
						: `Silk Abaya save failed. Draft: SAR ${draft}.`
					: !message &&
						(ar ? "لتجربة إعادة المحاولة، يمكن تعديل سعر العباءة." : "Edit Silk Abaya to try a failed save.")}
			</p>
			{draft !== null && (
				<Button size="sm" onClick={() => save("silk", draft)}>
					{ar ? "إعادة المحاولة" : "Retry"}
				</Button>
			)}
		</>
	);
}
