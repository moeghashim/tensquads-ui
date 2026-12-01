import { Button } from "@tensquads/ui/react";
import { useState } from "react";
import { Icon } from "../../../../packages/ui/src/icons/Icon";

export type CopyCodeButtonProps = {
	code: string;
	copyLabel: string;
	copiedLabel: string;
	failedLabel: string;
};

export function CopyCodeButton({ code, copyLabel, copiedLabel, failedLabel }: CopyCodeButtonProps) {
	const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

	const copyCode = async () => {
		try {
			await navigator.clipboard.writeText(code);
			setStatus("copied");
			window.setTimeout(() => setStatus("idle"), 1600);
		} catch {
			setStatus("failed");
		}
	};

	const copied = status === "copied";
	const before = copied ? "" : undefined;
	const after = copied ? undefined : "";

	return (
		<div className="copy-code-control">
			<Button variant="soft" size="sm" aria-label={copied ? copiedLabel : copyLabel} onClick={() => void copyCode()}>
				<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
					<span data-ts-off={before}>
						<Icon name="copy" size={14} />
					</span>
					<span data-ts-off={after}>
						<Icon name="check" size={14} />
					</span>
				</span>
				<span className="ts-motion-swap" aria-hidden="true">
					<span data-ts-off={before}>{copyLabel}</span>
					<span data-ts-off={after}>{copiedLabel}</span>
				</span>
			</Button>
			<span role="status" aria-live="polite" className="copy-code-control__status">
				{status === "failed" ? failedLabel : copied ? copiedLabel : ""}
			</span>
		</div>
	);
}
