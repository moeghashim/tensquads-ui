import { byCell, createGridFocus, definePrimitive, type GridCell, type GridFocusReason, selects } from "@ui-sdk/core";

export type RecordGridOptions = {
	rows: number;
	cols: number;
	pageSize: number;
	activeRow: number;
	activeCol: number;
	showActive?: boolean;
	onMove?: (cell: GridCell, details: { from: GridCell | null; reason: GridFocusReason; shift: boolean }) => void;
	onReveal?: (cell: GridCell) => void;
};

function toGridCell(row: number, col: number): GridCell | null {
	return row >= 0 && col >= 0 ? { row, col } : null;
}

export const recordTableGrid = definePrimitive({
	name: "record-table-grid",
	options: {
		rows: "number",
		cols: "number",
		pageSize: "number",
		activeRow: "number",
		activeCol: "number",
		showActive: "boolean",
		onMove: "action",
		onReveal: "action",
	},
	state: (options: RecordGridOptions) => ({
		active: toGridCell(options.activeRow, options.activeCol),
		showActive: options.showActive !== false,
	}),
	sync: (options: RecordGridOptions) => ({
		active: toGridCell(options.activeRow, options.activeCol),
		showActive: options.showActive !== false,
	}),
	api: (context) => ({
		grid: createGridFocus(context, {
			key: "active",
			rows: () => context.options().rows,
			cols: () => context.options().cols,
			pageSize: () => context.options().pageSize,
			reveal: (cell) => context.options().onReveal?.(cell),
			onMove: (cell, details) => context.options().onMove?.(cell, details),
		}),
	}),
	slots: (slot) => ({
		root: slot({
			attrs: () => ({}),
		}),
		cell: slot<{ id: string; row: number; col: number }>({
			props: { id: "string", row: "number", col: "number" },
			selects: selects({ active: byCell, showActive: () => [true, false] }),
			attrs: (state, { props, api }) => ({
				role: "gridcell",
				tabindex: api.grid.tabIndex(state, props),
				"data-grid-row": String(props.row),
				"data-grid-col": String(props.col),
				"data-active": state.showActive && api.grid.isActive(state, props) ? "" : undefined,
			}),
			on: {
				keydown: (event, { api, el }) => {
					if (event.defaultPrevented) return;
					if (
						el &&
						event.target === el &&
						!el.hasAttribute("data-cell") &&
						(event.key === "Enter" || event.key === " ")
					) {
						const control = el.querySelector<HTMLElement>("button, [role=checkbox]");
						if (control) {
							event.preventDefault();
							control.click();
							return;
						}
					}
					api.grid.keydown(event);
				},
				pointerdown: (event, { api, props, el }) => {
					const target = event.target;
					if (
						!(target instanceof Element) ||
						!el?.contains(target) ||
						target.closest('[data-slot="record-table-editor"]')
					)
						return;
					api.grid.focus(props, { reason: "item-press", event, shift: event.shiftKey });
				},
			},
			bind: (el, { api, props }) => api.grid.bind(el, props),
		}),
	}),
});
