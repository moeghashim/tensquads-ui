import type { Locale } from "../state";
import { type GalleryTask, isGuidedTask } from "../task-index";
import { description } from "../task-search";
import { TemplateMiniature } from "./template-miniature";

const reasons = {
	RecordTable: { en: "Edit prices for several products in one grid.", ar: "تعديل أسعار عدة منتجات في جدول واحد." },
	CurrencyInput: { en: "Enter one price in Saudi riyals.", ar: "إدخال سعر واحد بالريال السعودي." },
	InlineEdit: { en: "Change one value without leaving the page.", ar: "تعديل قيمة واحدة دون مغادرة الصفحة." },
	DataTable: { en: "Compare prices in a read-only table.", ar: "مقارنة الأسعار في جدول للعرض فقط." },
};
export function reason(task: GalleryTask, locale: Locale) {
	if (isGuidedTask(task)) return task.phrases[locale][1];
	if (task.kind === "component" && Object.hasOwn(reasons, task.name))
		return reasons[task.name as keyof typeof reasons][locale];
	return description(task, locale);
}

export function TaskPreview({ task, locale }: { task: GalleryTask; locale: Locale }) {
	const ar = locale === "ar";
	if (isGuidedTask(task)) return null;
	if (task.kind === "template")
		return (
			<div className="tpl-card__stage">
				<TemplateMiniature id={task.name} locale={locale} />
			</div>
		);
	if (task.name === "RecordTable" || task.name === "DataTable") {
		const rows = ar
			? [
					["عود كمبودي", "٨٩٠"],
					["ورد طائفي", "٦٤٠"],
					["عباءة حريرية", "٥٢٠"],
				]
			: [
					["Cambodian Oud", "890"],
					["Taif Rose", "640"],
					["Silk abaya", "520"],
				];
		return (
			<table className="task-prices">
				<thead>
					<tr>
						<th>{ar ? "المنتج" : "Product"}</th>
						<th>{ar ? "السعر (ر.س)" : "Price (SAR)"}</th>
					</tr>
				</thead>
				<tbody>
					{rows.map(([name, price], index) => (
						<tr key={name}>
							<td>{name}</td>
							<td data-editing={(task.name === "RecordTable" && index === 0) || undefined}>{price}</td>
						</tr>
					))}
				</tbody>
			</table>
		);
	}
	if (task.name === "CurrencyInput" || task.name === "InlineEdit")
		return (
			<div className="task-sample">
				<small>{ar ? "سعر المنتج" : "Product price"}</small>
				<span data-editing>{ar ? "٨٩٠٫٠٠ ر.س" : "SAR 890.00"}</span>
			</div>
		);
	return (
		<ul className="task-sample">
			{task.phrases[locale].map((text) => (
				<li key={text}>{text}</li>
			))}
		</ul>
	);
}
