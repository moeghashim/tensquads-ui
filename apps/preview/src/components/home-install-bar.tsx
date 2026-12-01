import { Button } from "@tensquads/ui/react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../../../../packages/ui/src/icons/Icon";

export type HomeInstallBarProps = {
	code: string;
	copyLabel: string;
	copiedLabel: string;
	failedLabel: string;
};

export function HomeInstallBar({ code, copyLabel, copiedLabel, failedLabel }: HomeInstallBarProps) {
	const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
	const timer = useRef<ReturnType<typeof setTimeout>>(null);

	useEffect(
		() => () => {
			if (timer.current !== null) clearTimeout(timer.current);
		},
		[],
	);

	const copyCode = async () => {
		if (timer.current !== null) clearTimeout(timer.current);
		try {
			await navigator.clipboard.writeText(code);
			setStatus("copied");
			timer.current = setTimeout(() => setStatus("idle"), 1600);
		} catch {
			setStatus("failed");
		}
	};

	const copied = status === "copied";
	const before = copied ? "" : undefined;
	const after = copied ? undefined : "";

	return (
		<div className="home-install">
			<div className="cmd-bar home-hero__cmd" dir="ltr">
				<span className="cmd-bar__prompt" aria-hidden="true">
					$
				</span>
				{/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard focus lets Safari users scroll the install command. */}
				<code tabIndex={0}>{code}</code>
				<Button
					className="cmd-bar__copy"
					variant="ghost"
					size="sm"
					aria-label={copied ? copiedLabel : copyLabel}
					onClick={() => void copyCode()}
				>
					<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
						<span data-ts-off={before}>
							<Icon name="copy" />
						</span>
						<span data-ts-off={after}>
							<Icon name="check" />
						</span>
					</span>
				</Button>
			</div>
			<span
				role="status"
				aria-live="polite"
				className={status === "failed" ? "home-install__status" : "ts-motion-sr-text"}
			>
				{status === "failed" ? failedLabel : copied ? copiedLabel : ""}
			</span>
		</div>
	);
}
