import { CopyButton } from "@tensquads/ui/react";

export type CopyCodeButtonProps = {
	code: string;
	copyLabel: string;
	copiedLabel: string;
	failedLabel: string;
};

export function CopyCodeButton({ code, copyLabel, copiedLabel, failedLabel }: CopyCodeButtonProps) {
	return (
		<div className="copy-code-control">
			<CopyButton
				value={code}
				variant="soft"
				size="sm"
				labels={{ copy: copyLabel, copied: copiedLabel, failed: failedLabel }}
			/>
		</div>
	);
}
