# ApprovalCard

Import `ApprovalCard`, `ApprovalCardProps`, `ApprovalCardLabels`, `ApprovalCardRisk`, `ApprovalCardDecisionScope`, and `ApprovalCardDecisionDetails` from `@tensquads/ui/react`. Pass a platform `approval_request` as `request`. The card displays its action, content, amount, optional labeled rule and limit, and decision controls. `actionLabels` localizes action ids. `ruleLabels` maps rule ids to human-readable labels; an unmapped rule id is hidden. The amount appears first. A labelled rule names the limit, so it replaces the word "Limit" ("Refund limit $42.00"). Without a label the card shows "Limit $42.00"; a labelled rule with no limit shows the label alone. The task id comes from the request.

The title inherits [Card](../Card/Card.md) typography (`text-sm`, weight 600). Content and decision outcomes use `text-sm`; content uses the emphasis colour. The meta and limit rows use `text-xs`, with the amount at weight 600.

When `risk`, `expiresAt`, and `allowAlways` are all omitted, the card keeps its default Approve and Decline layout. When any of those props is defined, including `expiresAt={null}` or `allowAlways={false}`, the card switches to Allow once, optional Always allow, and Deny, keeping one primary solid button.

```tsx
import { ApprovalCard } from "@tensquads/ui/react";

export function RefundApproval() {
	return (
		<ApprovalCard
			request={{
				approvalId: "apr-1044",
				action: "refund_order",
				content: "Refund order #1044. Two mugs arrived cracked.",
				contentHash: "sha256-4f2a9c",
				rule: "refund_limit",
				limit: 100_000_000,
				amount: 42_000_000,
				bot: "bot-support",
				taskId: "task-311",
			}}
			actionLabels={{ refund_order: "Refund order" }}
			ruleLabels={{ refund_limit: "Refund limit" }}
			squadmates={{ "bot-support": "kyoto" }}
			risk="medium"
			allowAlways
			onDecision={(command, details) => console.log(command.decision, details?.scope)}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `request` | `Pick<PlatformApprovalRequest, "approvalId" \| "action" \| "content" \| "contentHash" \| "rule" \| "limit" \| "amount" \| "bot" \| "taskId">` | Yes | — | The platform approval request. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default labels and number format. |
| `actionLabels` | `Record<string, string>` | No | `{}` | Maps action IDs to titles. |
| `ruleLabels` | `Record<string, string>` | No | `{}` | Maps rule IDs to labels. An unmapped rule ID stays hidden. |
| `labels` | `Partial<ApprovalCardLabels>` | No | — | Overrides default copy. |
| `disabled` | `boolean` | No | `false` | Disables all decision buttons. |
| `squadmates` | `Readonly<Record<string, AgentSlug>>` | No | — | Maps bot IDs to squadmates using the [OwnerMessageView mapping rules](../OwnerMessage/OwnerMessage.md). The squadmate waits while the request is open, shows a green check only after approval, and returns to idle after rejection or expiry. |
| `decision` | `"approve" \| "reject"` | No | — | Restores a locked decided state from saved host state. |
| `decisionScope` | `"once" \| "always"` | No | `"once"` | Restores the scope label when `decision` is `approve` in the upgraded layout. |
| `risk` | `"low" \| "medium" \| "high"` | No | — | Risk badge in the header. `high` adds a danger line and hides Always allow. |
| `expiresAt` | `string \| number \| Date \| null` | No | — | Expiry as a date string, epoch milliseconds or `Date`. Shows a countdown (warning colour below two minutes) and blocks decisions at expiry. `null` or an invalid date disables expiry. |
| `now` | `string \| number \| Date` | No | — | Host clock. It governs the countdown and expiry checks; the host must advance it. Without it the card updates once per second. |
| `allowAlways` | `boolean` | No | — | Shows Always allow only when `true` and `risk` is not `high`. |
| `alwaysAllowHint` | `string` | No | — | Note under the actions while Always allow is visible and unlocked. |
| `onDecision` | `(command: ApprovalDecisionCommandBody, details?: ApprovalCardDecisionDetails) => void \| boolean \| Promise<void \| boolean>` | No | — | Receives the command. Approvals also get `details.scope`; rejections get no `details`. Buttons stay disabled while it is pending. `false`, a throw or a rejection stops the local decision. |

`AgentSlug` (from `@tensquads/ui/schemas`) is one of `petra`, `pisa`, `kyoto`, `rio`, `zurich`, `giza`, `machu`, `angkor`, `delphi`, `sydney`, `greenwich`, `alexandria` or `venice`.

### PlatformApprovalRequest

The card reads these fields of the request.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `approvalId` | `string` | Yes | Approval ID. |
| `action` | `string` | Yes | Action ID. It is the title when `actionLabels` has no entry. |
| `content` | `string` | Yes | What the person approves. |
| `contentHash` | `string` | Yes | Hash that the decision returns. |
| `rule` | `string \| null` | Yes | Rule ID, or `null`. |
| `limit` | `number \| null` | Yes | Limit in millionths of a US dollar, or `null`. |
| `amount` | `number \| null` | Yes | Amount in millionths of a US dollar, or `null`. |
| `bot` | `string` | Yes | Bot ID. |
| `taskId` | `string` | Yes | Task ID. |

### ApprovalDecisionCommandBody

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `type` | `"ApprovalDecision"` | Yes | Command type. |
| `approvalId` | `string` | Yes | From the request. |
| `contentHash` | `string` | Yes | From the request. |
| `decision` | `"approve" \| "reject"` | Yes | The decision. |

### ApprovalCardDecisionDetails

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `scope` | `"once" \| "always"` | No | Scope of an approval. |

### ApprovalCardLabels

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `approve` | `string` | Yes | Approve button (default layout). |
| `decline` | `string` | Yes | Decline button. |
| `approved` | `string` | Yes | Outcome after Approve. |
| `declined` | `string` | Yes | Outcome after Decline. |
| `limit` | `string` | Yes | Word before the limit. |
| `amount` | `string` | Yes | Word before the amount. |
| `task` | `string` | Yes | Word before the task ID. |
| `allowOnce` | `string` | Yes | Allow once button. |
| `alwaysAllow` | `string` | Yes | Always allow button. |
| `deny` | `string` | Yes | Deny button. |
| `allowedOnce` | `string` | Yes | Outcome after Allow once. |
| `allowedAlways` | `string` | Yes | Outcome after Always allow. |
| `denied` | `string` | Yes | Outcome after Deny. |
| `riskLow` | `string` | Yes | Low risk badge. |
| `riskMedium` | `string` | Yes | Medium risk badge. |
| `riskHigh` | `string` | Yes | High risk badge. |
| `expiresIn` | `string` | Yes | Text before the countdown. |
| `expired` | `string` | Yes | Countdown text after expiry. |
| `expiredOutcome` | `string` | Yes | Outcome after expiry. |

In `labels`, each field is optional.

## Platform contract

See the [OwnerMessageView platform contract](../OwnerMessage/OwnerMessage.md#platform-contract) for the schema version, required request fields, `approval_decided` and `question_answered` messages, and command builders. Both `amount` and `limit` are integer millionths of a US dollar (for example `20000000` formats as `$20.00`). The card formats both with `formatMillionths` as US dollars with two decimal places and tabular figures (`en-US` or `ar-EG-u-nu-arab`). The host maps `details.scope` to the platform without changing the `ApprovalDecision` command shape.

`approvalId` and `contentHash` in a reply are text that a model wrote. Before the server acts on a decision, it must check both against its own record of the request. An id that the model made up is not a platform approval.

The OpenUI definition uses the same React card. Use `ApprovalCard(approvalId, action, content, contentHash, rule?, limit?, actionLabels?, locale?, labels?, ruleLabels?, amount?, bot?, taskId?, risk?, expiresAt?, allowAlways?, alwaysAllowHint?)`. It accepts `approvalId`, `action`, `content`, and `contentHash` directly, followed in positional order by optional nullable `rule` and `limit`, optional `actionLabels`, `locale`, `labels`, and `ruleLabels`, optional nullable `amount`, optional `bot` and `taskId`, and optional `risk`, nullable `expiresAt`, `allowAlways`, and `alwaysAllowHint`. Pass `limit` and `amount` as integer millionths of a US dollar (for example `20000000` renders as `$20.00`). When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. OpenUI `expiresAt` accepts a nonempty date string or null; it does not accept epoch numbers or `Date` objects. The adapter does not expose `now`, `decision`, or `decisionScope`. It has no `squadmates` map, so it shows no agent even when `bot` is supplied. A missing task id omits the task line. Its controls emit actions named `ApprovalDecision` with params `{ approvalId, contentHash, decision }`, adding `scope` on upgraded approvals. Decline and Deny send `"reject"`. Controls are disabled while streaming. The OpenUI adapter receives acceptance from `TensquadsRenderer.onAction`; return `chat.act(event, blockId)` from a `ChatReply.onAction` handler so a host veto reaches the card.

The host saves any standing rule before accepting an Always allow decision. The card only reports the scope and displays the outcome; it does not persist rules. Expiry locks the card without emitting a decision or cancellation command. The host handles any platform cancellation.

In an OpenUI reply, the user turn after a decision names the button and the card title, for example "Approve: Refund SAR 142 for order 1042".

## Keyboard and agent confirmation

Use Tab to move between decision buttons and press Enter or Space to decide. Every decision button carries `data-agent-confirm` naming the action, amount, and task so agent bridges require a person's confirmation (PLAN.md D31). Once decided or expired, all buttons are disabled.

## Motion

When a decision lands, the details area follows its measured height with a smooth spring. The result mark draws with `--ts-spring-bouncy`. Restored decisions render at rest. Reduced motion updates height immediately and fades in the mark.

## Credits

Takes the risk badge, expiry countdown, Allow once / Always allow approval-request idea, and motion recipes from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
