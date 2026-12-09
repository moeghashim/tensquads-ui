"use client";

import { createInputController, Textarea as UiTextarea } from "@ui-sdk/react/textarea";
import type { ComponentProps } from "react";

export type TextareaProps = ComponentProps<typeof UiTextarea>;

export { createInputController };

export function Textarea({ className, ...props }: TextareaProps) {
	return (
		<UiTextarea
			{...props}
			className={
				typeof className === "function"
					? (state) => ["ts-textarea", className(state)].filter(Boolean).join(" ")
					: ["ts-textarea", className].filter(Boolean).join(" ")
			}
		/>
	);
}
