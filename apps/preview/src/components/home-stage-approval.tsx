import { ApprovalCard } from "@tensquads/ui/react";
import type { PlatformApprovalRequest } from "@tensquads/ui/schemas";
import type { Locale } from "../state";
import type { Decision } from "./home-stage-state";

type StageApprovalProps = {
	locale: Locale;
	id: "refund" | "price";
	title: string;
	content: string;
	decision: Decision | undefined;
	onDecide: (decision: Decision) => void;
};

/** A library approval card. No task id, amount or limit: the sentence carries them in riyals. */
export function StageApproval({ locale, id, title, content, decision, onDecide }: StageApprovalProps) {
	const request: PlatformApprovalRequest = {
		seq: 1,
		at: "2025-11-19T12:00:00.000Z",
		type: "approval_request",
		approvalId: `home-stage-${id}`,
		action: id,
		content,
		contentHash: `sha256:home-stage-${id}`,
		rule: null,
		limit: null,
		amount: null,
		bot: "team-lead",
		taskId: "",
	};
	return (
		<ApprovalCard
			locale={locale}
			request={request}
			actionLabels={{ [id]: title }}
			squadmates={{ "team-lead": "petra" }}
			decision={decision}
			onDecision={(command) => onDecide(command.decision)}
		/>
	);
}
