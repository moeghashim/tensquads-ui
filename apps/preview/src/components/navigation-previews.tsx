import { Link } from "@tanstack/react-router";
import { TensquadsRenderer } from "@tensquads/ui/openui";
import { useState } from "react";
import {
	Accordion,
	AccordionHeader,
	AccordionItem,
	AccordionPanel,
	AccordionTrigger,
} from "../../../../packages/ui/src/react/Accordion/Accordion";
import {
	Breadcrumbs,
	BreadcrumbsEllipsis,
	BreadcrumbsItem,
	BreadcrumbsLink,
	BreadcrumbsList,
	BreadcrumbsPage,
	BreadcrumbsSeparator,
} from "../../../../packages/ui/src/react/Breadcrumbs/Breadcrumbs";
import {
	Pagination,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationList,
	PaginationNext,
	PaginationPrevious,
} from "../../../../packages/ui/src/react/Pagination/Pagination";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "../../../../packages/ui/src/react/Tabs/Tabs";
import {
	Tree,
	TreeItem,
	type TreeItemData,
	TreeItemIndicator,
	TreeItemLabel,
	visibleTreeRows,
} from "../../../../packages/ui/src/react/Tree/Tree";
import type { Locale } from "../state";

interface NavigationPreviewProps {
	locale: Locale;
	search: Record<string, unknown>;
	stream: string | undefined;
}

export function TabsPreview({ locale, search, stream }: NavigationPreviewProps) {
	const ar = locale === "ar";
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				heading: "تبويبات بالخط السفلي",
				label: "أقسام الكتالوج التفاعلية",
				items: [
					{ value: "overview", label: "نظرة عامة", panel: "٢٤ منتجًا نشطًا في أدوات المائدة، محدّثة اليوم." },
					{
						value: "fulfillment",
						label: "التنفيذ",
						panel: "الطلبات قبل الساعة ١٧:٠٠ تُشحن في اليوم نفسه بالرياض.",
					},
					{ value: "returns", label: "المرتجعات", panel: "يمكن إرجاع المنتجات غير المستخدمة خلال ٣٠ يومًا." },
					{ value: "audit", label: "سجل التدقيق", panel: "غير متاح في هذه الخطة.", disabled: true },
				],
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				heading: "Underline tabs",
				label: "Interactive catalog sections",
				items: [
					{ value: "overview", label: "Overview", panel: "24 active SKUs in Tableware, updated today." },
					{
						value: "fulfillment",
						label: "Fulfillment",
						panel: "Orders placed before 17:00 ship same day in Riyadh.",
					},
					{ value: "returns", label: "Returns", panel: "Unused items can be returned within 30 days." },
					{
						value: "audit",
						label: "Audit log",
						panel: "Audit log is disabled in this workspace.",
						disabled: true,
					},
				],
			};

	return (
		<div className="gallery">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="component-list" aria-label={ar ? "أمثلة التبويبات" : "Tabs examples"}>
				<h2>{copy.heading}</h2>
				<Tabs defaultValue="overview">
					<TabsList aria-label={copy.label}>
						{copy.items.map((item) => (
							<TabsTab key={item.value} value={item.value} disabled={item.disabled}>
								{item.label}
							</TabsTab>
						))}
						<TabsIndicator />
					</TabsList>
					{copy.items.map((item) => (
						<TabsPanel key={item.value} value={item.value}>
							{item.panel}
						</TabsPanel>
					))}
				</Tabs>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}

export function AccordionPreview({ locale, search, stream }: NavigationPreviewProps) {
	const ar = locale === "ar";
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				heading: "سياسات الشحن والاسترداد",
				items: [
					{
						value: "dispatch",
						title: "نافذة الشحن السريع في الرياض",
						content: "تُجهّز الطلبات المؤكدة قبل الساعة ١٦:٠٠ للشحن في اليوم نفسه.",
					},
					{
						value: "payout",
						title: "مراجعة الاسترداد قبل الصرف",
						content: "عمليات الاسترداد فوق ٥٠٠ ر.س. تنتظر تأكيد مو قبل أن يعتمدها زيورخ.",
					},
					{
						value: "vat",
						title: "إصدار فواتير الضريبة",
						content: "تُرفق فاتورة PDF تلقائيًا فور تحصيل الدفع.",
					},
					{
						value: "customs",
						title: "الجمارك الدولية (معطّل)",
						content: "غير مفعّل في هذا المتجر.",
						disabled: true,
					},
				],
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				heading: "Shipping and refund policies",
				items: [
					{
						value: "dispatch",
						title: "Express dispatch cutoff",
						content: "Orders confirmed before 16:00 enter same-day dispatch in Riyadh.",
					},
					{
						value: "payout",
						title: "Payout review threshold",
						content: "Refunds above SAR 500 pause for confirmation before Zurich releases the payout.",
					},
					{
						value: "vat",
						title: "VAT invoice generation",
						content: "PDF invoices are attached automatically once payment is captured.",
					},
					{
						value: "customs",
						title: "International customs (disabled)",
						content: "Not enabled for this store.",
						disabled: true,
					},
				],
			};

	return (
		<div className="gallery">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="component-list" aria-label={ar ? "أمثلة القائمة المطوية" : "Accordion examples"}>
				<h2>{copy.heading}</h2>
				<Accordion defaultValue={["dispatch"]}>
					{copy.items.map((item) => (
						<AccordionItem key={item.value} value={item.value} disabled={item.disabled}>
							<AccordionHeader>
								<AccordionTrigger>{item.title}</AccordionTrigger>
							</AccordionHeader>
							<AccordionPanel>{item.content}</AccordionPanel>
						</AccordionItem>
					))}
				</Accordion>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}

export function PaginationPreview({ locale, search, stream }: NavigationPreviewProps) {
	const ar = locale === "ar";
	const [page, setPage] = useState(3);
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				middle: "صفحة وسطى",
				first: "الصفحة الأولى (السابق معطّل)",
				prev: "الصفحة السابقة",
				next: "الصفحة التالية",
				labelMiddle: "ترقيم صفحات الطلبات التفاعلي",
				labelFirst: "ترقيم الصفحات من البداية",
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				middle: "Middle page",
				first: "First page (previous disabled)",
				prev: "Previous page",
				next: "Next page",
				labelMiddle: "Interactive orders pagination",
				labelFirst: "First page pagination",
			};

	return (
		<div className="gallery">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="component-list" aria-label={ar ? "أمثلة ترقيم الصفحات" : "Pagination examples"}>
				<h2>{copy.middle}</h2>
				<Pagination aria-label={copy.labelMiddle} pageCount={12} page={page} onPageChange={(next) => setPage(next)}>
					<PaginationList>
						{({ items }) => (
							<>
								<PaginationItem>
									<PaginationPrevious aria-label={copy.prev} />
								</PaginationItem>
								{items.map((item) => (
									<PaginationItem key={item}>
										{typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
									</PaginationItem>
								))}
								<PaginationItem>
									<PaginationNext aria-label={copy.next} />
								</PaginationItem>
							</>
						)}
					</PaginationList>
				</Pagination>
				<h2>{copy.first}</h2>
				<Pagination aria-label={copy.labelFirst} pageCount={12} defaultPage={1}>
					<PaginationList>
						{({ items }) => (
							<>
								<PaginationItem>
									<PaginationPrevious aria-label={copy.prev} />
								</PaginationItem>
								{items.map((item) => (
									<PaginationItem key={item}>
										{typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
									</PaginationItem>
								))}
								<PaginationItem>
									<PaginationNext aria-label={copy.next} />
								</PaginationItem>
							</>
						)}
					</PaginationList>
				</Pagination>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}

export function TreePreview({ locale, search, stream }: NavigationPreviewProps) {
	const ar = locale === "ar";
	const [expanded, setExpanded] = useState<string[]>(["catalog", "tableware"]);
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				heading: "مجموعات المنتجات",
				label: "شجرة الكتالوج التفاعلية",
				root: "الكتالوج",
				home: "منسوجات المنزل",
				homeKids: ["أغطية الكتان", "أغطية الوسائد"] as const,
				tableware: "أدوات المائدة",
				tableKids: ["الأكواب الفخارية", "ألواح خشب الزيتون"] as const,
				archived: "موسمي مؤرشف (معطّل)",
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				heading: "Product groups",
				label: "Interactive catalog tree",
				root: "Catalog",
				home: "Home textiles",
				homeKids: ["Linen throws", "Cushion covers"] as const,
				tableware: "Tableware",
				tableKids: ["Stoneware mugs", "Olive wood boards"] as const,
				archived: "Archived seasonal (disabled)",
			};

	const items: TreeItemData[] = [
		{
			value: "catalog",
			label: copy.root,
			children: [
				{
					value: "home",
					label: copy.home,
					children: [
						{ value: "throws", label: copy.homeKids[0] },
						{ value: "cushions", label: copy.homeKids[1] },
					],
				},
				{
					value: "tableware",
					label: copy.tableware,
					children: [
						{ value: "mugs", label: copy.tableKids[0] },
						{ value: "boards", label: copy.tableKids[1] },
					],
				},
				{
					value: "archived",
					label: copy.archived,
					disabled: true,
					children: [{ value: "winter", label: "2025" }],
				},
			],
		},
	];
	const rows = visibleTreeRows(items, expanded);

	return (
		<div className="gallery">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="component-list" aria-label={ar ? "أمثلة الشجرة" : "Tree examples"}>
				<h2>{copy.heading}</h2>
				<Tree
					aria-label={copy.label}
					items={items}
					expanded={expanded}
					onExpandedChange={setExpanded}
					defaultValue="mugs"
				>
					{rows.map(({ item }) => {
						const branch = Boolean(item.children?.length);
						return (
							<TreeItem key={item.value} value={item.value} branch={branch} disabled={item.disabled}>
								<TreeItemLabel>
									{branch && <TreeItemIndicator />}
									<span>{item.label}</span>
								</TreeItemLabel>
							</TreeItem>
						);
					})}
				</Tree>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}

export function BreadcrumbsPreview({ locale, search, stream }: NavigationPreviewProps) {
	const ar = locale === "ar";
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				standard: "مسار قياسي",
				truncated: "مسار مختصر",
				labelStandard: "مسار الطلب",
				labelTruncated: "مسار المستودع",
				trail: ["مساحة عمل المتجر", "الطلبات", "#1044"],
				trunc: ["مساحة عمل المتجر", "مركز الرياض", "المنطقة أ"],
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				standard: "Standard trail",
				truncated: "Truncated trail",
				labelStandard: "Order breadcrumb",
				labelTruncated: "Warehouse breadcrumb",
				trail: ["Store workspace", "Orders", "#1044"],
				trunc: ["Store workspace", "Riyadh Hub", "Zone A"],
			};

	return (
		<div className="gallery">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="component-list" aria-label={ar ? "أمثلة مسار التنقّل" : "Breadcrumbs examples"}>
				<h2>{copy.standard}</h2>
				<Breadcrumbs aria-label={copy.labelStandard}>
					<BreadcrumbsList>
						<BreadcrumbsItem>
							<BreadcrumbsLink href="#workspace">{copy.trail[0]}</BreadcrumbsLink>
						</BreadcrumbsItem>
						<BreadcrumbsSeparator />
						<BreadcrumbsItem>
							<BreadcrumbsLink href="#orders">{copy.trail[1]}</BreadcrumbsLink>
						</BreadcrumbsItem>
						<BreadcrumbsSeparator />
						<BreadcrumbsItem>
							<BreadcrumbsPage>
								<bdi dir="ltr">{copy.trail[2]}</bdi>
							</BreadcrumbsPage>
						</BreadcrumbsItem>
					</BreadcrumbsList>
				</Breadcrumbs>
				<h2>{copy.truncated}</h2>
				<Breadcrumbs aria-label={copy.labelTruncated}>
					<BreadcrumbsList>
						<BreadcrumbsItem>
							<BreadcrumbsLink href="#workspace">{copy.trunc[0]}</BreadcrumbsLink>
						</BreadcrumbsItem>
						<BreadcrumbsSeparator />
						<BreadcrumbsItem>
							<BreadcrumbsEllipsis />
						</BreadcrumbsItem>
						<BreadcrumbsSeparator />
						<BreadcrumbsItem>
							<BreadcrumbsLink href="#riyadh-hub">{copy.trunc[1]}</BreadcrumbsLink>
						</BreadcrumbsItem>
						<BreadcrumbsSeparator />
						<BreadcrumbsItem>
							<BreadcrumbsPage>{copy.trunc[2]}</BreadcrumbsPage>
						</BreadcrumbsItem>
					</BreadcrumbsList>
				</Breadcrumbs>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}
