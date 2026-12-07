// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { createVirtualizer, type VirtualItem, type Virtualizer } from "@ui-sdk/core";
import { Fragment, type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from "react";

const FIRST_ROWS = 40;
export const ROW_HEIGHT = 36;

function firstRows(count: number): VirtualItem[] {
	return Array.from({ length: Math.min(count, FIRST_ROWS) }, (_, index) => ({
		index,
		key: String(index),
		start: index * ROW_HEIGHT,
		size: ROW_HEIGHT,
	}));
}

export function useRowVirtualizer({ count, keepIndex }: { count: number; keepIndex: number | null }) {
	const [inst] = useState(() => {
		let latest = { count, keep: keepIndex };
		const virtual = createVirtualizer({
			count: () => latest.count,
			estimate: () => ROW_HEIGHT,
			overscan: 6,
			scrollMargin: ROW_HEIGHT,
			keep: () => (latest.keep === null ? [] : [latest.keep]),
		});
		return {
			virtual,
			update: (next: { count: number; keep: number | null }) => {
				const changed = next.count !== latest.count || next.keep !== latest.keep;
				latest = next;
				if (changed) virtual.refresh();
			},
		};
	});

	useEffect(() => {
		inst.update({ count, keep: keepIndex });
	}, [inst, count, keepIndex]);

	return {
		virtual: inst.virtual,
		connect: (el: HTMLElement | null) => (el ? inst.virtual.connect(el) : undefined),
	};
}

export function VirtualRows({
	virtual,
	count,
	span,
	getRowKey,
	renderRow,
}: {
	virtual: Virtualizer;
	count: number;
	span: number;
	getRowKey: (index: number) => string;
	renderRow: (index: number) => ReactNode;
}) {
	const measured = useSyncExternalStore(virtual.subscribe, virtual.items, () => null);
	const fallback = useMemo(() => firstRows(count), [count]);
	const unmeasured = !measured || (measured.length === 0 && count > 0);
	const items = unmeasured ? fallback : measured;
	const last = items.at(-1);
	const bottom = unmeasured ? 0 : last ? Math.max(0, virtual.size() - (last.start + last.size)) : 0;

	return (
		<>
			{items.map((item, index) => {
				const previous = items[index - 1];
				const gap = item.start - (previous ? previous.start + previous.size : 0);
				return (
					<Fragment key={getRowKey(item.index)}>
						{gap > 0 && (
							// biome-ignore lint/a11y/noAriaHiddenOnFocusable: Non-focusable virtualization spacer row.
							<tr key="__spacer" aria-hidden="true" className="ts-rt-spacer">
								<td colSpan={span} style={{ blockSize: gap }} aria-hidden="true" />
							</tr>
						)}
						{renderRow(item.index)}
					</Fragment>
				);
			})}
			{bottom > 0 && (
				// biome-ignore lint/a11y/noAriaHiddenOnFocusable: Non-focusable virtualization spacer row.
				<tr aria-hidden="true" className="ts-rt-spacer">
					<td colSpan={span} style={{ blockSize: bottom }} aria-hidden="true" />
				</tr>
			)}
		</>
	);
}
