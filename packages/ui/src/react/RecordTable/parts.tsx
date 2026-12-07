"use client";

import { createParts, type PartProps } from "@ui-sdk/react/primitive";
import type { ComponentType } from "react";
import { type RecordGridOptions, recordTableGrid } from "./grid.js";

const parts = createParts(recordTableGrid, {
	root: "div",
	cell: "td",
});

export type GridRootProps = PartProps<"div"> & RecordGridOptions;
export type GridCellPartProps = PartProps<"td"> & { id: string; row: number; col: number };

export const GridRoot: ComponentType<GridRootProps> = parts.Root as ComponentType<GridRootProps>;
export const GridCellPart: ComponentType<GridCellPartProps> = parts.Cell as ComponentType<GridCellPartProps>;
