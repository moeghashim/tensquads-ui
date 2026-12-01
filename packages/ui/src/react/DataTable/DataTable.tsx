import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { animateReorderedItems, measureOffsets, stopLayoutMotion } from "../internal/motion/layout.js";

export type DataTableColumn = { key: string; label: string; align?: "start" | "end"; width?: string; mono?: boolean };
export type DataTableRow = { id: string; cells: Record<string, string | ReactNode> };
export type DataTableProps = {
	caption: string;
	columns: DataTableColumn[];
	rows: DataTableRow[];
	selectedId?: string;
	onRowSelect?: (id: string) => void;
};

function initialsFor(name: string) {
	const words = name.trim().split(/\s+/).filter(Boolean);
	const initials = words.length > 1 ? `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}` : (words[0] ?? "").slice(0, 2);
	return initials.toLocaleUpperCase("en");
}

export function EntityCell({
	name,
	detail,
	tint = "primary",
}: {
	initials?: string;
	name: string;
	detail: string;
	tint?: "primary" | "success" | "warning" | "danger";
}) {
	return (
		<span className="ts-data-table__entity">
			<span className={`ts-data-table__tile ts-data-table__tile--${tint}`} aria-hidden="true">
				{initialsFor(name)}
			</span>
			<span className="ts-data-table__entity-copy">
				<strong>{name}</strong>
				<span title={detail}>{detail}</span>
			</span>
		</span>
	);
}

export function PersonCell({ name, email }: { name: string; email: string }) {
	return (
		<span className="ts-data-table__stack">
			<strong>{name}</strong>
			<span title={email}>{email}</span>
		</span>
	);
}

export function StackCell({ primary, secondary }: { primary: string; secondary: string }) {
	return (
		<span className="ts-data-table__stack">
			<strong>{primary}</strong>
			<span title={secondary}>{secondary}</span>
		</span>
	);
}

export function StatusCell({ label, tone }: { label: string; tone?: BadgeTone }) {
	return <Badge tone={tone}>{label}</Badge>;
}

function orderChanged(previous: readonly string[], next: readonly string[]) {
	const nextIndex = new Map(next.map((id, index) => [id, index]));
	let last = -1;
	for (const id of previous) {
		const current = nextIndex.get(id);
		if (current === undefined) continue;
		if (current < last) return true;
		last = current;
	}
	return false;
}

export function DataTable({ caption, columns, rows, selectedId, onRowSelect }: DataTableProps) {
	const bodyRef = useRef<HTMLTableSectionElement>(null);
	const previousIds = useRef<string[]>([]);
	const previousOffsets = useRef<Map<string, number>>(new Map());
	const rowIds = rows.map((row) => row.id);
	const orderSignature = rowIds.join("\0");

	useLayoutEffect(() => {
		const body = bodyRef.current;
		if (!body) return;
		stopLayoutMotion(body);
		const nextOffsets = measureOffsets(body);
		if (previousIds.current.length > 0 && orderChanged(previousIds.current, rowIds)) {
			animateReorderedItems(body, previousOffsets.current);
		}
		previousIds.current = rowIds;
		previousOffsets.current = nextOffsets;
	}, [orderSignature]);

	useEffect(() => {
		const body = bodyRef.current;
		return () => {
			if (body) stopLayoutMotion(body);
		};
	}, []);

	return (
		// biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard focus lets Safari users scroll the wide table.
		<div className="ts-data-table__scroll" tabIndex={0} title={caption}>
			<table className="ts-data-table">
				<caption>{caption}</caption>
				<thead>
					<tr>
						{columns.map((column) => (
							<th
								key={column.key}
								scope="col"
								className={column.align === "end" ? "is-end" : undefined}
								style={column.width ? { inlineSize: column.width } : undefined}
							>
								{column.label}
							</th>
						))}
					</tr>
				</thead>
				<tbody ref={bodyRef}>
					{rows.map((row) => (
						<tr
							key={row.id}
							data-ts-layout-key={row.id}
							tabIndex={onRowSelect ? 0 : undefined}
							aria-selected={onRowSelect ? row.id === selectedId : undefined}
							className={row.id === selectedId ? "is-selected" : undefined}
							onClick={onRowSelect ? () => onRowSelect(row.id) : undefined}
							onKeyDown={
								onRowSelect
									? (event) => {
											if (
												event.target === event.currentTarget &&
												(event.key === "Enter" || event.key === " ")
											) {
												event.preventDefault();
												onRowSelect(row.id);
											}
										}
									: undefined
							}
						>
							{columns.map((column) => (
								<td
									key={column.key}
									className={[column.align === "end" && "is-end", column.mono && "is-mono"]
										.filter(Boolean)
										.join(" ")}
								>
									{row.cells[column.key] ?? ""}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
