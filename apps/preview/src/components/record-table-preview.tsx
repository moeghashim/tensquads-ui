import { TensquadsRenderer } from "@tensquads/ui/openui";
import { useMemo, useRef, useState } from "react";
import { ICON_PATHS } from "../../../../packages/ui/src/icons/icons";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import { EmptyState } from "../../../../packages/ui/src/react/EmptyState/EmptyState";
import { Input } from "../../../../packages/ui/src/react/Input/Input";
import { MenuItem, MenuSeparator } from "../../../../packages/ui/src/react/Menu/Menu";
import {
	type AgentCellState,
	type CellSaveStatus,
	type ColumnFilter,
	type RecordColumn,
	RecordTable,
	type RecordTableDensity,
	type RowMenuTarget,
	type SelectionBarTarget,
} from "../../../../packages/ui/src/react/RecordTable/RecordTable";
import type { Locale } from "../../../../packages/ui/src/schemas";

type ProductRow = {
	id: string;
	name: string;
	sku: string;
	price: number;
	stock: number;
	status: "Live" | "Draft" | "Out of stock";
	category: string;
	owner: string;
	url: string;
	updated: string;
	featured: boolean;
};

function productRows(locale: Locale): ProductRow[] {
	const ar = locale === "ar";
	return [
		{
			id: "p-01",
			name: ar ? "عود كمبودي ملكي ١٠٠ مل" : "Royal Cambodian Oud 100ml",
			sku: "OUD-0104",
			price: 890,
			stock: 14,
			status: "Live",
			category: ar ? "عطور" : "Perfume",
			owner: ar ? "نورة العتيبي" : "Noura Al-Otaibi",
			url: "store.tensquads.sa/oud-100",
			updated: "2026-12-04",
			featured: true,
		},
		{
			id: "p-02",
			name: ar ? "دهن ورد طائفي ١٢ مل" : "Taif Rose Attar 12ml",
			sku: "OUD-0118",
			price: 640,
			stock: 4,
			status: "Live",
			category: ar ? "عطور" : "Perfume",
			owner: ar ? "خالد الحربي" : "Khalid Al-Harbi",
			url: "store.tensquads.sa/taif-attar",
			updated: "2026-12-03",
			featured: true,
		},
		{
			id: "p-03",
			name: ar ? "عباية كتان حرير — رملي" : "Silk Linen Abaya — Sand",
			sku: "ABY-0209",
			price: 520,
			stock: 19,
			status: "Live",
			category: ar ? "ملابس" : "Clothing",
			owner: ar ? "سارة القحطاني" : "Sara Al-Qahtani",
			url: "store.tensquads.sa/abaya-sand",
			updated: "2026-12-05",
			featured: true,
		},
		{
			id: "p-04",
			name: ar ? "عباية بشت نجدي" : "Najdi Bisht Abaya",
			sku: "ABY-0214",
			price: 480,
			stock: 0,
			status: "Out of stock",
			category: ar ? "ملابس" : "Clothing",
			owner: ar ? "سارة القحطاني" : "Sara Al-Qahtani",
			url: "store.tensquads.sa/najdi-bisht",
			updated: "2026-11-29",
			featured: false,
		},
		{
			id: "p-05",
			name: ar ? "صندوق هدايا تمر سكري ٢ كجم" : "Sukkari Rutab Gift Box 2kg",
			sku: "DAT-0301",
			price: 310,
			stock: 38,
			status: "Live",
			category: ar ? "تمور" : "Dates",
			owner: ar ? "عمر الدوسري" : "Omar Al-Dosari",
			url: "store.tensquads.sa/sukkari-2kg",
			updated: "2026-12-06",
			featured: true,
		},
		{
			id: "p-06",
			name: ar ? "تمر عجوة المدينة الفاخر ١ كجم" : "Ajwa Madinah Reserve 1kg",
			sku: "DAT-0308",
			price: 265,
			stock: 3,
			status: "Live",
			category: ar ? "تمور" : "Dates",
			owner: ar ? "عمر الدوسري" : "Omar Al-Dosari",
			url: "store.tensquads.sa/ajwa-1kg",
			updated: "2026-12-02",
			featured: true,
		},
		{
			id: "p-07",
			name: ar ? "قهوة خولانية حبوب كاملة" : "Khawlani Arabica Whole Bean",
			sku: "COF-0402",
			price: 185,
			stock: 52,
			status: "Live",
			category: ar ? "قهوة" : "Coffee",
			owner: ar ? "خالد الحربي" : "Khalid Al-Harbi",
			url: "store.tensquads.sa/khawlani",
			updated: "2026-12-05",
			featured: false,
		},
		{
			id: "p-08",
			name: ar ? "خلطة قهوة سعودية بالهيل" : "Saudi Cardamom Qahwa Blend",
			sku: "COF-0411",
			price: 145,
			stock: 64,
			status: "Live",
			category: ar ? "قهوة" : "Coffee",
			owner: ar ? "نورة العتيبي" : "Noura Al-Otaibi",
			url: "store.tensquads.sa/qahwa-blend",
			updated: "2026-12-04",
			featured: true,
		},
		{
			id: "p-09",
			name: ar ? "بخور عنبر ومسك ٦٠ جم" : "Amber & Musk Bukhoor 60g",
			sku: "OUD-0127",
			price: 135,
			stock: 27,
			status: "Draft",
			category: ar ? "عطور" : "Perfume",
			owner: ar ? "نورة العتيبي" : "Noura Al-Otaibi",
			url: "store.tensquads.sa/amber-bukhoor",
			updated: "2026-12-01",
			featured: false,
		},
		{
			id: "p-10",
			name: ar ? "إسبريسو جازان أحادي المصدر" : "Single-Origin Jazan Espresso",
			sku: "COF-0419",
			price: 95,
			stock: 0,
			status: "Out of stock",
			category: ar ? "قهوة" : "Coffee",
			owner: ar ? "خالد الحربي" : "Khalid Al-Harbi",
			url: "store.tensquads.sa/jazan-espresso",
			updated: "2026-11-28",
			featured: false,
		},
	];
}

type BulkRow = {
	id: string;
	name: string;
	price: number;
	stock: number;
	status: "Live" | "Draft";
	updated: string;
};

function generateThousandRows(locale: Locale): BulkRow[] {
	const ar = locale === "ar";
	const numFmt = new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US", { useGrouping: false });
	const categories = ar ? ["عود", "قهوة", "تمور", "عباية"] : ["Oud", "Coffee", "Dates", "Abaya"];
	return Array.from({ length: 1000 }, (_, i) => {
		const num = i + 1;
		const cat = categories[i % categories.length]!;
		const day = String((i % 28) + 1).padStart(2, "0");
		const month = String((i % 12) + 1).padStart(2, "0");
		return {
			id: `row-${num}`,
			name: ar ? `${cat} رقم ${numFmt.format(num)}` : `${cat} item #${numFmt.format(num)}`,
			price: 50 + ((i * 37) % 950),
			stock: (i * 13) % 120,
			status: i % 5 === 0 ? "Draft" : "Live",
			updated: `2026-${month}-${day}`,
		};
	});
}

export function RecordTablePreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [rows, setRows] = useState<ProductRow[]>(() => productRows(locale));
	const [searchQuery, setSearchQuery] = useState("");
	const [density, setDensity] = useState<RecordTableDensity>("comfortable");
	const [filters, setFilters] = useState<ColumnFilter[]>([]);
	const [columnOrder, setColumnOrder] = useState<string[]>([
		"product",
		"sku",
		"price",
		"stock",
		"status",
		"category",
		"owner",
		"url",
		"updated",
		"featured",
	]);
	const [hiddenColumns, setHiddenColumns] = useState<string[]>(["sku"]);
	const [selection, setSelection] = useState<string[]>([]);
	const [cellStatus, setCellStatus] = useState<Record<string, CellSaveStatus>>({});
	const [barRows, setBarRows] = useState<ProductRow[]>(() => productRows(locale).slice(0, 5));
	const [barSelection, setBarSelection] = useState<string[]>(["p-01", "p-02", "p-03"]);
	const [stateRows, setStateRows] = useState<ProductRow[]>(() => productRows(locale).slice(0, 4));
	const [stateCellStatus, setStateCellStatus] = useState<Record<string, CellSaveStatus>>({});
	const [agentRunning, setAgentRunning] = useState(false);
	const [agentStates, setAgentStates] = useState<Record<string, { state: AgentCellState; text: string }>>({
		"p-01": { state: "done", text: "عود كمبودي فاخر بعبق خشبي دافئ يدوم طويلاً للمناسبات الرسمية." },
		"p-02": { state: "running", text: "" },
		"p-03": { state: "failed", text: "" },
		"p-04": { state: "queued", text: "" },
	});
	const nextProductNumber = useRef(11);
	const [lastEvent, setLastEvent] = useState<string | null>(null);
	const thousandRows = useMemo(() => generateThousandRows(locale), [locale]);
	const filteredRows = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return rows;
		return rows.filter(
			(r) =>
				r.name.toLowerCase().includes(q) || r.sku.toLowerCase().includes(q) || r.category.toLowerCase().includes(q),
		);
	}, [rows, searchQuery]);

	const columns = useMemo<RecordColumn<ProductRow>[]>(
		() => [
			{
				id: "product",
				header: ar ? "المنتج" : "Product",
				type: "text",
				width: 244,
				thumbnail: true,
				accessor: (r) => r.name,
				aggregate: "count",
			},
			{
				id: "sku",
				header: ar ? "الرمز" : "SKU",
				type: "text",
				width: 112,
				accessor: (r) => r.sku,
			},
			{
				id: "price",
				header: ar ? "السعر" : "Price",
				type: "currency",
				currency: "SAR",
				currencyInHeader: true,
				width: 128,
				editable: true,
				accessor: (r) => r.price,
				aggregate: "avg",
			},
			{
				id: "stock",
				header: ar ? "المخزون" : "Stock",
				type: "number",
				width: 96,
				editable: true,
				inputType: "numeric",
				accessor: (r) => r.stock,
				cell: (r) => {
					const num = new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US").format(r.stock);
					if (r.stock === 0) {
						return (
							<span className="ts-rt-num ts-rt-tag-text" data-tone="danger">
								{num}
							</span>
						);
					}
					if (r.stock < 5) {
						return (
							<span className="ts-rt-num ts-rt-tag-text" data-tone="warning">
								{ar ? `${num} · منخفض` : `${num} · Low`}
							</span>
						);
					}
					return <span className="ts-rt-num">{num}</span>;
				},
				aggregate: "sum",
			},
			{
				id: "status",
				header: ar ? "الحالة" : "Status",
				type: "tag",
				status: true,
				width: 128,
				editable: true,
				accessor: (r) => r.status,
				options: [
					{ value: "Live", label: ar ? "نشط" : "Live", tone: "success" },
					{ value: "Draft", label: ar ? "مسودة" : "Draft", tone: "default" },
					{ value: "Out of stock", label: ar ? "نفد المخزون" : "Out of stock", tone: "danger" },
				],
			},
			{
				id: "category",
				header: ar ? "الفئة" : "Category",
				type: "tag",
				width: 112,
				editable: true,
				accessor: (r) => r.category,
				options: [
					{ value: ar ? "عطور" : "Perfume", tone: "default" },
					{ value: ar ? "ملابس" : "Clothing", tone: "default" },
					{ value: ar ? "تمور" : "Dates", tone: "default" },
					{ value: ar ? "قهوة" : "Coffee", tone: "default" },
				],
			},
			{
				id: "owner",
				header: ar ? "المسؤول" : "Owner",
				type: "person",
				width: 160,
				editable: true,
				accessor: (r) => r.owner,
				options: [
					{ value: ar ? "نورة العتيبي" : "Noura Al-Otaibi" },
					{ value: ar ? "خالد الحربي" : "Khalid Al-Harbi" },
					{ value: ar ? "سارة القحطاني" : "Sara Al-Qahtani" },
					{ value: ar ? "عمر الدوسري" : "Omar Al-Dosari" },
				],
			},
			{
				id: "url",
				header: ar ? "الرابط" : "URL",
				type: "url",
				width: 196,
				editable: true,
				accessor: (r) => r.url,
			},
			{
				id: "updated",
				header: ar ? "آخر تحديث" : "Updated",
				type: "date",
				width: 124,
				editable: true,
				accessor: (r) => r.updated,
			},
			{
				id: "featured",
				header: ar ? "مميز" : "Featured",
				type: "boolean",
				width: 88,
				editable: true,
				accessor: (r) => r.featured,
			},
		],
		[ar],
	);

	const bulkColumns = useMemo<RecordColumn<BulkRow>[]>(
		() => [
			{
				id: "name",
				header: ar ? "المنتج" : "Product",
				type: "text",
				width: 220,
				thumbnail: true,
				accessor: (r) => r.name,
				aggregate: "count",
			},
			{
				id: "price",
				header: ar ? "السعر" : "Price",
				type: "currency",
				currency: "SAR",
				currencyInHeader: true,
				width: 130,
				accessor: (r) => r.price,
				aggregate: "avg",
			},
			{
				id: "stock",
				header: ar ? "المخزون" : "Stock",
				type: "number",
				width: 100,
				accessor: (r) => r.stock,
				aggregate: "sum",
			},
			{
				id: "status",
				header: ar ? "الحالة" : "Status",
				type: "tag",
				status: true,
				width: 120,
				accessor: (r) => r.status,
				options: [
					{ value: "Live", label: ar ? "نشط" : "Live", tone: "success" },
					{ value: "Draft", label: ar ? "مسودة" : "Draft", tone: "default" },
				],
			},
			{
				id: "updated",
				header: ar ? "آخر تحديث" : "Updated",
				type: "date",
				width: 130,
				accessor: (r) => r.updated,
			},
		],
		[ar],
	);

	const handleCellCommit = (rowId: string, columnId: string, value: string | boolean) => {
		setRows((prev) =>
			prev.map((row) => {
				if (row.id !== rowId) return row;
				if (columnId === "price") {
					const next = value === "" ? 0 : Number(value);
					return Number.isNaN(next) ? row : { ...row, price: next };
				}
				if (columnId === "stock") {
					const next = value === "" ? 0 : Number(value);
					return Number.isNaN(next) ? row : { ...row, stock: next };
				}
				if (columnId === "status") {
					return { ...row, status: String(value) as ProductRow["status"] };
				}
				if (columnId === "category") return { ...row, category: String(value) };
				if (columnId === "owner") return { ...row, owner: String(value) };
				if (columnId === "url") return { ...row, url: String(value) };
				if (columnId === "updated") return { ...row, updated: String(value) };
				if (columnId === "featured") return { ...row, featured: Boolean(value) };
				return row;
			}),
		);
		const key = `${rowId}:${columnId}`;
		setCellStatus((prev) => ({ ...prev, [key]: "saving" }));
		void Promise.resolve().then(() => {
			setCellStatus((prev) => ({ ...prev, [key]: "saved" }));
		});
		setLastEvent(`commit:${rowId}:${columnId}=${String(value)}`);
	};

	const renderRowMenu = (target: RowMenuTarget) => {
		const count = target.rowIds.length;
		const deleteLabel = ar
			? count > 1
				? `حذف ${count} منتجات`
				: "حذف المنتج"
			: count > 1
				? `Delete ${count} products`
				: "Delete product";
		return (
			<>
				<MenuItem onSelect={() => setLastEvent(`open:${target.rowId}`)}>{ar ? "فتح" : "Open"}</MenuItem>
				<MenuItem onSelect={() => setLastEvent(`duplicate:${target.rowId}`)}>{ar ? "تكرار" : "Duplicate"}</MenuItem>
				<MenuSeparator />
				<MenuItem
					data-agent-confirm={deleteLabel}
					onSelect={() => {
						const remove = new Set(target.rowIds);
						setRows((prev) => prev.filter((r) => !remove.has(r.id)));
						setSelection((prev) => prev.filter((id) => !remove.has(id)));
						setLastEvent(`delete:${target.rowIds.join(",")}`);
					}}
				>
					{deleteLabel}
				</MenuItem>
			</>
		);
	};

	const renderSelectionBar = (
		{ rowIds }: SelectionBarTarget,
		onUpdateRows: typeof setRows,
		onClearSelection: () => void,
	) => {
		const count = rowIds.length;
		const confirmText = ar
			? count > 1
				? `حذف ${count} منتجات`
				: "حذف منتج واحد"
			: count > 1
				? `Delete ${count} products`
				: "Delete 1 product";
		return (
			<>
				<Button
					variant="soft"
					size="sm"
					onClick={() => {
						const selectedSet = new Set(rowIds);
						onUpdateRows((prev) => prev.map((r) => (selectedSet.has(r.id) ? { ...r, status: "Live" } : r)));
						setLastEvent(`bulk-status:${rowIds.join(",")}`);
					}}
				>
					{ar ? "تعيين الحالة" : "Set status"}
				</Button>
				<Button
					variant="soft"
					size="sm"
					onClick={() => {
						const selectedSet = new Set(rowIds);
						onUpdateRows((prev) => prev.map((r) => (selectedSet.has(r.id) ? { ...r, price: r.price + 10 } : r)));
						setLastEvent(`bulk-price:${rowIds.join(",")}`);
					}}
				>
					{ar ? "تغيير السعر" : "Change price"}
				</Button>
				<Button
					variant="danger"
					size="sm"
					data-agent-confirm={confirmText}
					style={{ marginInlineStart: "auto" }}
					onClick={() => {
						const remove = new Set(rowIds);
						onUpdateRows((prev) => prev.filter((r) => !remove.has(r.id)));
						onClearSelection();
						setLastEvent(`bulk-delete:${rowIds.join(",")}`);
					}}
				>
					{ar ? "حذف" : "Delete"}
				</Button>
			</>
		);
	};

	return (
		<div className="gallery component-list" data-testid="record-table-preview">
			<Card flush data-testid="record-table-products-card">
				<div className="ts-rt-head">
					<search className="ts-rt-bar">
						<div className="ts-rt-bar__search">
							<span className="ts-rt-bar__search-icon" aria-hidden="true">
								<svg
									width={15}
									height={15}
									viewBox="0 0 16 16"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
									aria-hidden="true"
								>
									<path d={ICON_PATHS.search} />
								</svg>
							</span>
							<Input
								type="search"
								className="ts-rt-bar__input"
								aria-label={ar ? "ابحث في المنتجات" : "Search products"}
								placeholder={ar ? "ابحث في المنتجات" : "Search products"}
								value={searchQuery}
								onValueChange={setSearchQuery}
							/>
						</div>
						<span className="ts-rt-bar__sep" aria-hidden="true" />
						<div className="ts-rt-bar__actions">
							<RecordTable.FilterBar
								columns={columns}
								filters={filters}
								onFiltersChange={setFilters}
								locale={locale}
							/>
							<RecordTable.ColumnsButton
								columns={columns}
								columnOrder={columnOrder}
								onColumnOrderChange={setColumnOrder}
								hiddenColumns={hiddenColumns}
								onHiddenColumnsChange={setHiddenColumns}
								density={density}
								onDensityChange={setDensity}
								locale={locale}
							/>
						</div>
					</search>
				</div>
				<RecordTable
					aria-label={ar ? "المنتجات" : "Products"}
					data={filteredRows}
					getRowId={(r) => r.id}
					columns={columns}
					locale={locale}
					density={density}
					onDensityChange={setDensity}
					defaultSort={{ columnId: "price", direction: "desc" }}
					filters={filters}
					onFiltersChange={setFilters}
					columnOrder={columnOrder}
					onColumnOrderChange={setColumnOrder}
					hiddenColumns={hiddenColumns}
					onHiddenColumnsChange={setHiddenColumns}
					selection={selection}
					onSelectionChange={setSelection}
					onCellCommit={handleCellCommit}
					cellStatus={cellStatus}
					selectionBar={(target) => renderSelectionBar(target, setRows, () => setSelection([]))}
					onRowOpen={(rowId) => setLastEvent(`row-open:${rowId}`)}
					rowMenu={renderRowMenu}
					empty={
						<EmptyState
							title={
								filters.length > 0 || searchQuery.trim()
									? ar
										? "لا توجد منتجات تطابق هذه التصفيات"
										: "No products match these filters"
									: ar
										? "لا توجد منتجات"
										: "No products"
							}
							description={
								filters.length > 0 || searchQuery.trim()
									? ar
										? `امسح تصفية أو عدّلها لعرض جميع المنتجات (${new Intl.NumberFormat("ar-EG-u-nu-arab").format(rows.length)}).`
										: `Clear or adjust a filter to see all ${rows.length} products.`
									: ar
										? "أضف منتجًا جديدًا للبدء."
										: "Add a product to get started."
							}
							action={
								filters.length > 0 || searchQuery.trim() ? (
									<Button
										variant="soft"
										size="sm"
										onClick={() => {
											setFilters([]);
											setSearchQuery("");
										}}
									>
										{ar ? "مسح التصفيات" : "Clear filters"}
									</Button>
								) : undefined
							}
						/>
					}
				>
					<RecordTable.Footer>
						<Button
							variant="ghost"
							size="sm"
							onClick={() => {
								const nextNum = nextProductNumber.current++;
								const newId = `p-new-${nextNum}`;
								setRows((prev) => [
									...prev,
									{
										id: newId,
										name: ar ? `منتج جديد ${nextNum}` : `New product ${nextNum}`,
										sku: `NEW-${String(nextNum).padStart(4, "0")}`,
										price: 150,
										stock: 10,
										status: "Draft",
										category: ar ? "عطور" : "Perfume",
										owner: ar ? "نورة العتيبي" : "Noura Al-Otaibi",
										url: `store.tensquads.sa/item-${nextNum}`,
										updated: "2026-12-07",
										featured: false,
									},
								]);
								setLastEvent(`add:${newId}`);
							}}
						>
							{ar ? "+ إضافة منتج" : "+ Add product"}
						</Button>
					</RecordTable.Footer>
				</RecordTable>
			</Card>

			{lastEvent && (
				<p data-testid="record-table-last-event" role="status">
					{lastEvent}
				</p>
			)}

			<Card
				flush
				data-testid="record-table-states-card"
				title={
					ar ? "حالات الخلايا — التمرير، الخلية النشطة، والتعديل" : "Cell states — hover, active cell, and editing"
				}
				subtitle={
					ar
						? "مرّر فوق صف لعرض تظليل التمرير وسهم الاختيار ومربع التحديد. انقر على خلية أو تنقّل بالأسهم لإظهار حلقة الخلية النشطة. انقر على السعر أو الحالة للتعديل المباشر."
						: "Hover a row for hover fills, picker chevrons and boolean checkboxes. Click any cell or move with arrow keys to show the active-cell ring. Click Price or Status to edit inline."
				}
			>
				<RecordTable
					aria-label={ar ? "حالات الخلايا" : "Cell states"}
					data={stateRows}
					getRowId={(r) => r.id}
					columns={columns
						.filter((column) => ["product", "price", "stock", "status", "featured"].includes(column.id))
						.map(({ aggregate: _aggregate, ...column }) => column)}
					locale={locale}
					cellStatus={stateCellStatus}
					onCellCommit={(rowId, columnId, value) => {
						setStateRows((prev) =>
							prev.map((row) => {
								if (row.id !== rowId) return row;
								if (columnId === "price") {
									const next = value === "" ? 0 : Number(value);
									return Number.isNaN(next) ? row : { ...row, price: next };
								}
								if (columnId === "stock") {
									const next = value === "" ? 0 : Number(value);
									return Number.isNaN(next) ? row : { ...row, stock: next };
								}
								if (columnId === "status") return { ...row, status: String(value) as ProductRow["status"] };
								if (columnId === "featured") return { ...row, featured: Boolean(value) };
								return row;
							}),
						);
						const key = `${rowId}:${columnId}`;
						setStateCellStatus((prev) => ({ ...prev, [key]: "saved" }));
						setLastEvent(`states-commit:${rowId}:${columnId}=${String(value)}`);
					}}
				/>
			</Card>

			<Card
				flush
				data-testid="record-table-selection-card"
				title={ar ? "شريط التحديد" : "Selection bar"}
				count={new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US").format(barRows.length)}
			>
				<RecordTable
					aria-label={ar ? "المنتجات المحددة" : "Selected products"}
					data={barRows}
					getRowId={(r) => r.id}
					columns={columns
						.filter((column) => column.id !== "sku")
						.slice(0, 5)
						.map(({ editable: _editable, aggregate: _aggregate, ...column }) => column)}
					locale={locale}
					selection={barSelection}
					onSelectionChange={setBarSelection}
					selectionBar={(target) => renderSelectionBar(target, setBarRows, () => setBarSelection([]))}
				/>
			</Card>

			<Card
				flush
				data-testid="record-table-agent-card"
				title={ar ? "عمود الوكيل" : "Agent column"}
				count={new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US").format(4)}
			>
				<RecordTable
					aria-label={ar ? "أوصاف الوكيل" : "Agent descriptions"}
					data={productRows(locale).slice(0, 4)}
					getRowId={(r) => r.id}
					locale={locale}
					selectable={false}
					onCellRetry={(rowId) => {
						setAgentStates((prev) => ({
							...prev,
							[rowId]: { state: "running", text: "" },
						}));
						setLastEvent(`retry:${rowId}`);
					}}
					columns={[
						{
							id: "product",
							header: ar ? "المنتج" : "Product",
							type: "text",
							width: 244,
							thumbnail: true,
							accessor: (r) => r.name,
						},
						{
							id: "price",
							header: ar ? "السعر" : "Price",
							type: "currency",
							currency: "SAR",
							currencyInHeader: true,
							width: 128,
							accessor: (r) => r.price,
						},
						{
							id: "arabicDesc",
							header: ar ? "الوصف العربي" : "Arabic description",
							type: "agent",
							squadmate: "alexandria",
							accessor: (r) => agentStates[r.id]?.text ?? "",
							agentState: (r) => agentStates[r.id]?.state ?? "queued",
							running: agentRunning,
							onRun: () => {
								setAgentRunning(true);
								setLastEvent("agent-run");
							},
							onPause: () => {
								setAgentRunning(false);
								setLastEvent("agent-pause");
							},
							aggregate: "percentFilled",
						},
					]}
				/>
			</Card>

			<Card
				flush
				data-testid="record-table-compact-card"
				title={ar ? "كثافة مضغوطة — جدول افتراضي (١٠٠٠ صف)" : "Compact density — virtualized grid (1,000 rows)"}
				count={ar ? "١٠٠٠" : "1,000"}
			>
				<RecordTable
					aria-label={ar ? "الكتالوج الكامل" : "Full catalog"}
					data={thousandRows}
					getRowId={(r) => r.id}
					columns={bulkColumns}
					density="compact"
					locale={locale}
					maxHeight={320}
				/>
			</Card>

			<Card flush title={ar ? "جدول فارغ" : "Empty table"}>
				<RecordTable
					aria-label={ar ? "جدول فارغ" : "Empty table"}
					data={[]}
					getRowId={(r: ProductRow) => r.id}
					columns={columns.slice(0, 4)}
					locale={locale}
					empty={
						<EmptyState
							title={ar ? "لا توجد منتجات مطابقة" : "No matching products"}
							description={ar ? "جرّب إضافة أول منتج إلى الكتالوج." : "Add your first product to the catalog."}
						/>
					}
				/>
			</Card>

			{stream && (
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}
