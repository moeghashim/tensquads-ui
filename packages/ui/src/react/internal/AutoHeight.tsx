"use client";

import type { ReactNode } from "react";
import { useAutoHeight } from "./motion/useAutoHeight.js";

export function AutoHeight({
	children,
	preset = "smooth",
	className,
}: {
	children: ReactNode;
	preset?: "smooth" | "snappy";
	className?: string;
}) {
	const { outerRef, innerRef } = useAutoHeight(preset);
	return (
		<div ref={outerRef} className="ts-motion-auto-height">
			<div ref={innerRef} className={className}>
				{children}
			</div>
		</div>
	);
}
