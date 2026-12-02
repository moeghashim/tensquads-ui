"use client";

import type { HTMLAttributes } from "react";

export type KbdProps = HTMLAttributes<HTMLElement>;

export function Kbd({ className, children, dir = "ltr", ...props }: KbdProps) {
	return (
		<kbd {...props} dir={dir} data-slot="kbd" className={["ts-kbd", className].filter(Boolean).join(" ")}>
			<bdi dir="ltr">{children}</bdi>
		</kbd>
	);
}

export type KbdGroupProps = HTMLAttributes<HTMLSpanElement>;

export function KbdGroup({ className, children, dir = "ltr", ...props }: KbdGroupProps) {
	return (
		<span
			{...props}
			dir={dir}
			data-slot="kbd-group"
			className={["ts-kbd-group", className].filter(Boolean).join(" ")}
		>
			{children}
		</span>
	);
}
