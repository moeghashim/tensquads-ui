# ApprovalCard

Import `ApprovalCard`, `ApprovalCardProps`, `ApprovalCardLabels`, `ApprovalCardRisk`, `ApprovalCardDecisionScope`, and `ApprovalCardDecisionDetails` from `@tensquads/ui/react`. Pass a platform `approval_request` as `request`. The card displays its action, content, amount, optional labeled rule and limit, and decision controls. `actionLabels` localizes action ids. `ruleLabels` maps rule ids to human-readable labels; an unmapped rule id is hidden. The amount appears first. A labelled rule names the limit, so it replaces the word "Limit" ("Refund limit $42.00"). Without a label the card shows "Limit $42.00"; a labelled rule with no limit shows the label alone. The task id comes from the request.

The title inherits [Card](../Card/Card.md) typography (`text-sm`, weight 600). Content and decision outcomes use `text-sm`; content uses the emphasis colour. The meta and limit rows use `text-xs`, with the amount at weight 600.

When `risk`, `expiresAt`, and `allowAlways` are all omitted, the card keeps its default Approve and Decline layout. When any of those props is defined, including `expiresAt={null}` or `allowAlways={false}`, the card switches to Allow once, optional Always allow, and Deny, keeping one primary solid button.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `request` | `Pick<PlatformApprovalRequest, ...>` | Platform approval request identifiers, action, content, rule, limit, amount, bot, and task id. `amount` and `limit` are integer millionths of a US dollar (for example `20000000` renders as `$20.00`). |
| `locale` | `"en" \| "ar"` | Sets default labels and number formatting. Defaults to `"en"`. |
| `actionLabels` | `Record<string, string>` | Maps action ids to display titles. |
| `ruleLabels` | `Record<string, string>` | Maps rule ids to display labels. Unmapped rule ids stay hidden. |
| `labels` | `Partial<ApprovalCardLabels>` | Overrides default copy for buttons, outcomes, risk badges, expiry text, amount, limit, and task. |
| `disabled` | `boolean` | Disables all decision buttons. |
| `squadmates` | `Readonly<Record<string, AgentSlug>>` | Maps bot ids to squadmates using the [OwnerMessageView mapping rules](../OwnerMessage/OwnerMessage.md). |
| `decision` | `"approve" \| "reject"` | Restores a locked decided state from saved host state. |
| `decisionScope` | `"once" \| "always"` | Restores the approval scope label when `decision="approve"` in upgraded mode. Defaults to `"once"`. |
| `risk` | `"low" \| "medium" \| "high"` | Shows a risk badge in the card header. `"high"` adds an inline-start danger border line and hides Always allow automatically. |
| `expiresAt` | `string \| number \| Date \| null` | Expiry as a date string, epoch milliseconds, or `Date`. Shows a tabular countdown, with warning colour below two minutes. Blocks decisions at or after expiry. Null or invalid dates disable expiry. |
| `now` | `string \| number \| Date` | Optional host clock in the same date formats. A valid value governs both countdown rendering and decision-time expiry checks; the host must advance it. Otherwise, a client effect updates the display once per second and each decision checks the current wall clock. |
| `allowAlways` | `boolean` | Shows the secondary Always allow button only when `true` and `risk` is not `"high"`. |
| `alwaysAllowHint` | `string` | Optional helper note shown below the actions while Always allow is visible and unlocked. |
| `onDecision` | `(command, details?) => void \| boolean \| Promise<void \| boolean>` | Receives the unchanged `ApprovalDecision` command body. Approvals include `{ scope: "once" \| "always" }`, including `"once"` in the default layout. Rejections have no details argument. Buttons stay disabled while the handler is pending. Returning `false`, throwing, or rejecting prevents the local decision from being saved. |

## Platform contract

See the [OwnerMessageView platform contract](../OwnerMessage/OwnerMessage.md#platform-contract) for the schema version, required request fields, `approval_decided` and `question_answered` messages, and command builders. Both `amount` and `limit` are integer millionths of a US dollar (for example `20000000` formats as `$20.00`). The card formats both with `formatMillionths` as US dollars with two decimal places and tabular figures (`en-US` or `ar-EG-u-nu-arab`). The host maps `details.scope` to the platform without changing the `ApprovalDecision` command shape.

The OpenUI definition uses the same React card. Use `ApprovalCard(approvalId, action, content, contentHash, rule?, limit?, actionLabels?, locale?, labels?, ruleLabels?, amount?, bot?, taskId?, risk?, expiresAt?, allowAlways?, alwaysAllowHint?)`. It accepts `approvalId`, `action`, `content`, and `contentHash` directly, followed in positional order by optional nullable `rule` and `limit`, optional `actionLabels`, `locale`, `labels`, and `ruleLabels`, optional nullable `amount`, optional `bot` and `taskId`, and optional `risk`, nullable `expiresAt`, `allowAlways`, and `alwaysAllowHint`. Pass `limit` and `amount` as integer millionths of a US dollar (for example `20000000` renders as `$20.00`). When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. OpenUI `expiresAt` accepts a nonempty date string or null; it does not accept epoch numbers or `Date` objects. The adapter does not expose `now`, `decision`, or `decisionScope`. It has no `squadmates` map, so it shows no agent even when `bot` is supplied. A missing task id omits the task line. Its controls emit actions named `ApprovalDecision` with params `{ approvalId, contentHash, decision }`, adding `scope` on upgraded approvals. Decline and Deny send `"reject"`. Controls are disabled while streaming. The OpenUI adapter receives acceptance from `TensquadsRenderer.onAction`; return `chat.act(event, blockId)` from a `ChatReply.onAction` handler so a host veto reaches the card.

The host saves any standing rule before accepting an Always allow decision. The card only reports the scope and displays the outcome; it does not persist rules. Expiry locks the card without emitting a decision or cancellation command. The host handles any platform cancellation.

## Keyboard and agent confirmation

Use Tab to move between decision buttons and press Enter or Space to decide. Every decision button carries `data-agent-confirm` naming the action, amount, and task so agent bridges require a person's confirmation (PLAN.md D31). Once decided or expired, all buttons are disabled.

## Motion

When a decision lands, the details area follows its measured height with a smooth spring. The result mark draws with `--ts-spring-bouncy`. Restored decisions render at rest. Reduced motion updates height immediately and fades in the mark.

## Credits

Takes the risk badge, expiry countdown, Allow once / Always allow approval-request idea, and motion recipes from UI Stacks (MIT), rebuilt on UI SDK `Button` and Agent-UI tokens.
