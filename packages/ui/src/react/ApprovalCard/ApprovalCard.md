# ApprovalCard

Import `ApprovalCard`, `ApprovalCardProps`, `ApprovalCardLabels`, `ApprovalCardRisk`, `ApprovalCardDecisionScope`, and `ApprovalCardDecisionDetails` from `@tensquads/ui/react`. Pass a platform `approval_request` as `request`. The card displays its action, content, amount, optional labeled rule and limit, and decision controls. `actionLabels` localizes action ids. `ruleLabels` maps rule ids to human-readable labels; an unmapped rule id is hidden. The amount appears first. A labelled rule names the limit, so it replaces the word "Limit" ("Refund limit $42.00"). Without a label the card shows "Limit $42.00"; a labelled rule with no limit shows the label alone. The task id comes from the request.

When `risk`, `expiresAt`, and `allowAlways` are all omitted, the card keeps its default Approve and Decline layout. When any of those props is set, the card switches to Allow once, optional Always allow, and Deny, keeping one primary solid button.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `request` | `Pick<PlatformApprovalRequest, ...>` | Platform approval request identifiers, action, content, rule, limit, amount, bot, and task id. |
| `locale` | `"en" \| "ar"` | Sets default labels and number formatting. Defaults to `"en"`. |
| `actionLabels` | `Record<string, string>` | Maps action ids to display titles. |
| `ruleLabels` | `Record<string, string>` | Maps rule ids to display labels. Unmapped rule ids stay hidden. |
| `labels` | `Partial<ApprovalCardLabels>` | Overrides default copy for buttons, outcomes, risk badges, expiry text, amount, limit, and task. |
| `disabled` | `boolean` | Disables all decision buttons. |
| `squadmates` | `Readonly<Record<string, AgentSlug>>` | Maps bot ids to squadmates using the [OwnerMessageView mapping rules](../OwnerMessage/OwnerMessage.md). |
| `decision` | `"approve" \| "reject"` | Restores a locked decided state from saved host state. |
| `decisionScope` | `"once" \| "always"` | Restores the approval scope label when `decision="approve"` in upgraded mode. Defaults to `"once"`. |
| `risk` | `"low" \| "medium" \| "high"` | Shows a risk badge in the card header. `"high"` adds an inline-start danger border line and hides Always allow automatically. |
| `expiresAt` | `string \| number \| Date \| null` | Shows a tabular countdown in the header. Switches to warning colour below two minutes. Locks the card when expired. |
| `now` | `string \| number \| Date` | Optional host-supplied clock for deterministic countdown rendering. When omitted, a client effect updates the timer once per second. |
| `allowAlways` | `boolean` | Shows the secondary Always allow button unless `risk="high"`. |
| `alwaysAllowHint` | `string` | Optional helper note shown below the actions while Always allow is visible and unlocked. |
| `onDecision` | `(command, details?) => void \| boolean \| Promise<void \| boolean>` | Receives the unchanged `ApprovalDecision` command body and `{ scope: "once" \| "always" }` on approval. Returning `false` or rejecting leaves the card undecided. |

## Platform contract

See the [OwnerMessageView platform contract](../OwnerMessage/OwnerMessage.md#platform-contract) for the schema version, required request fields, `approval_decided` and `question_answered` messages, and command builders. The card formats `amount` with two decimal places and tabular figures. The host maps `details.scope` to the platform without changing the `ApprovalDecision` command shape.

The OpenUI definition uses the same React card. It accepts `approvalId`, `action`, `content`, and `contentHash` directly, with optional nullable `rule`, `limit`, and `amount`, optional `bot` and `taskId`, `actionLabels`, `locale`, `labels`, `ruleLabels`, plus optional `risk`, `expiresAt`, `allowAlways`, and `alwaysAllowHint`. The OpenUI adapter has no `squadmates` map, so it shows no agent even when `bot` is supplied. A missing task id omits the task line. Its controls emit actions named `ApprovalDecision` with params `{ approvalId, contentHash, decision }`, adding `scope` on upgraded approvals. Decline and Deny send `"reject"`. Controls are disabled while streaming. The OpenUI adapter receives acceptance from `TensquadsRenderer.onAction`; return `chat.act(event, blockId)` from a `ChatReply.onAction` handler so a host veto reaches the card.

## Keyboard, agent confirmation, and motion

Use Tab to move between decision buttons and press Enter or Space to decide. Every decision button carries `data-agent-confirm` naming the action, amount, and task so agent bridges require a person's confirmation (PLAN.md D31). Once decided or expired, all buttons are disabled. Decided outcomes draw their check or cross mark once with the D36 drawn-mark recipe (`--ts-ease-enter`); reduced motion fades the mark without stroke movement.

## Credits

Takes the risk badge, expiry countdown, and Allow once / Always allow approval-request idea from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
