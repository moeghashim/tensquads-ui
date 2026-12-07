"use client";

import { createParts } from "@ui-sdk/react/primitive";
import { recordTableGrid } from "./grid.js";

export const { Root: GridRoot, Cell: GridCellPart } = createParts(recordTableGrid, {
	root: "div",
	cell: "td",
});
