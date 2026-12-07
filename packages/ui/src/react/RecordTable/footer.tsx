// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { ICON_PATHS } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import {
	Menu,
	MenuContent,
	MenuGroupLabel,
	MenuItemIndicator,
	MenuRadioGroup,
	MenuRadioItem,
	MenuTrigger,
} from "../Menu/Menu.js";
import { aggregateLabels, aggregateShortLabels, columnAlign, computeAggregate, isNum } from "./logic.js";
import type { Aggregate, RecordColumn } from "./types.js";

function InlineIcon({ name, size = 12 }: { name: keyof typeof ICON_PATHS; size?: number }) {
	return (
		<svg
			className="ts-rt-icon"
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={ICON_PATHS[name]} />
		</svg>
	);
}

export function AggregateRow<T>({
	columns,
	rows,
	aggregates,
	locale,
	selectable,
	interactive = true,
	onChange,
}: {
	columns: RecordColumn<T>[];
	rows: T[];
	aggregates: Record<string, Aggregate>;
	locale: Locale;
	selectable: boolean;
	interactive?: boolean;
	onChange: (columnId: string, kind: Aggregate) => void;
}) {
	const labels = aggregateLabels(locale);
	const shortLabels = aggregateShortLabels(locale);
	const calculateLabel = locale === "ar" ? "حساب" : "Calculate";

	return (
		<tfoot className="ts-rt-tfoot">
			<tr>
				{selectable && <td className="ts-rt-td ts-rt-pin-check" aria-hidden="true" />}
				{columns.map((col, ci) => {
					const kind: Aggregate = aggregates[col.id] ?? col.aggregate ?? (ci === 0 ? "count" : "none");
					const val = computeAggregate(kind, col, rows, locale);
					const align = columnAlign(col);
					const opts: Aggregate[] = [
						"none",
						"count",
						"empty",
						"filled",
						"percentFilled",
						...(isNum(col.type) ? (["sum", "avg", "min", "max"] as const) : []),
					];
					const tdClass = [
						"ts-rt-td",
						ci === 0 && "ts-rt-pin-first",
						align === "end" && "ts-rt-td--end",
						align === "center" && "ts-rt-td--center",
					]
						.filter(Boolean)
						.join(" ");

					if (!interactive) {
						return (
							<td key={col.id} className={tdClass}>
								{val ? (
									<div className="ts-rt-total">
										<span className="ts-rt-total__label">{shortLabels[kind]}</span>
										<span className="ts-rt-total__val">{val}</span>
									</div>
								) : null}
							</td>
						);
					}

					return (
						<td key={col.id} className={tdClass}>
							<Menu>
								<MenuTrigger
									render={(triggerProps) => (
										<button
											{...triggerProps}
											type="button"
											className="ts-rt-calc"
											data-empty={val ? undefined : ""}
											data-first={ci === 0 ? "" : undefined}
										>
											{val ? (
												<>
													<span className="ts-rt-total__label">{shortLabels[kind]}</span>{" "}
													<span className="ts-rt-total__val">{val}</span>
													<span className="ts-rt-sr">{` (${col.header})`}</span>
												</>
											) : (
												<>
													<span>{calculateLabel}</span>
													<span className="ts-rt-sr">{` ${col.header}`}</span>
													<InlineIcon name="chevron" size={12} />
												</>
											)}
										</button>
									)}
								/>
								<MenuContent side="top" align="start" sideOffset={4}>
									<MenuRadioGroup value={kind} onValueChange={(next) => onChange(col.id, next as Aggregate)}>
										<MenuGroupLabel>
											{calculateLabel} · {col.header}
										</MenuGroupLabel>
										{opts.map((opt) => (
											<MenuRadioItem key={opt} value={opt}>
												<MenuItemIndicator>
													<InlineIcon name="check" size={12} />
												</MenuItemIndicator>
												{labels[opt]}
											</MenuRadioItem>
										))}
									</MenuRadioGroup>
								</MenuContent>
							</Menu>
						</td>
					);
				})}
			</tr>
		</tfoot>
	);
}
