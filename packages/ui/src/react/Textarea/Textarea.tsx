import { createInputController, Textarea as UiTextarea } from "@ui-sdk/react/textarea";
import type { ComponentProps } from "react";

export type TextareaVariant = "soft" | "outline";
export type TextareaProps = ComponentProps<typeof UiTextarea> & { variant?: TextareaVariant };

export { createInputController };

export function Textarea({ variant = "soft", className, ...props }: TextareaProps) {
	const classes = ["ts-textarea", `ts-textarea--${variant}`].join(" ");
	return (
		<UiTextarea
			{...props}
			className={
				typeof className === "function"
					? (state) => [classes, className(state)].filter(Boolean).join(" ")
					: [classes, className].filter(Boolean).join(" ")
			}
		/>
	);
}
