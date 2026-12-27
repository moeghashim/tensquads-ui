"use client";

import { useContext, useEffect, useId, useRef, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import { type AgentSlug, AgentSlugSchema, type Locale } from "../../schemas/index.js";
import type { PlatformApprovalRequest } from "../../schemas/platform.js";
import { approvalDecisionCommand, formatMillionths } from "../../schemas/platform.js";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { Card } from "../Card/Card.js";
import { AutoHeight } from "../internal/AutoHeight.js";
import { isolateCurrency } from "../internal/currency.js";
import { Squadmate, squadmateCharacterName } from "../Squadmate/Squadmate.js";
import { ApprovalNoteContext } from "./note.js";

export type ApprovalCardRisk = "low" | "medium" | "high";
export type ApprovalCardDecisionScope = "once" | "always";
export type ApprovalCardDecisionDetails = {
	scope?: ApprovalCardDecisionScope;
};

export type ApprovalCardLabels = {
	approve: string;
	decline: string;
	approved: string;
	declined: string;
	limit: string;
	amount: string;
	task: string;
	allowOnce: string;
	alwaysAllow: string;
	deny: string;
	allowedOnce: string;
	allowedAlways: string;
	denied: string;
	riskLow: string;
	riskMedium: string;
	riskHigh: string;
	expiresIn: string;
	expired: string;
	expiredOutcome: string;
};

export type ApprovalCardProps = {
	request: Pick<
		PlatformApprovalRequest,
		"approvalId" | "action" | "content" | "contentHash" | "rule" | "limit" | "amount" | "bot" | "taskId"
	>;
	locale?: Locale;
	actionLabels?: Record<string, string>;
	ruleLabels?: Record<string, string>;
	labels?: Partial<ApprovalCardLabels>;
	disabled?: boolean;
	squadmates?: Readonly<Record<string, AgentSlug>>;
	decision?: "approve" | "reject";
	decisionScope?: ApprovalCardDecisionScope;
	risk?: ApprovalCardRisk;
	expiresAt?: string | number | Date | null;
	now?: string | number | Date;
	allowAlways?: boolean;
	alwaysAllowHint?: string;
	onDecision?: (
		command: ReturnType<typeof approvalDecisionCommand>,
		details?: ApprovalCardDecisionDetails,
		// biome-ignore lint/suspicious/noConfusingVoidType: Preserve support for async handlers that return no value or a boolean veto.
	) => void | boolean | Promise<void | boolean>;
};

const RISK_TONE: Record<ApprovalCardRisk, BadgeTone> = {
	low: "default",
	medium: "warning",
	high: "danger",
};

function toEpochMs(value: string | number | Date | null | undefined): number | undefined {
	if (value === null || value === undefined) return undefined;
	const ms = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value);
	return Number.isFinite(ms) ? ms : undefined;
}

function formatRemaining(remainingMs: number, locale: Locale): string {
	const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	const numberLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const twoDigit = new Intl.NumberFormat(numberLocale, {
		minimumIntegerDigits: 2,
		useGrouping: false,
	});
	if (hours > 0) {
		const hourFmt = new Intl.NumberFormat(numberLocale, { useGrouping: false });
		return `${hourFmt.format(hours)}:${twoDigit.format(minutes)}:${twoDigit.format(seconds)}`;
	}
	return `${twoDigit.format(minutes)}:${twoDigit.format(seconds)}`;
}

export function ApprovalCard({
	request,
	locale = "en",
	actionLabels = {},
	ruleLabels = {},
	labels: labelOverrides,
	disabled = false,
	squadmates,
	decision,
	decisionScope,
	risk,
	expiresAt,
	now,
	allowAlways,
	alwaysAllowHint,
	onDecision,
}: ApprovalCardProps) {
	const [localDecision, setLocalDecision] = useState<"approve" | "reject">();
	const [localScope, setLocalScope] = useState<ApprovalCardDecisionScope>();
	const [pending, setPending] = useState(false);
	const note = useContext(ApprovalNoteContext);
	const noteId = useId();
	const describedBy = note ? noteId : undefined;
	const initialDecision = useRef(decision);
	const selected = decision ?? localDecision;
	const selectedScope = decision !== undefined ? (decisionScope ?? "once") : (localScope ?? "once");
	const animateOutcome = selected !== undefined && selected !== initialDecision.current;

	const expiresAtMs = toEpochMs(expiresAt);
	const controlledNowMs = toEpochMs(now);
	const [clockMs, setClockMs] = useState<number | undefined>(undefined);

	useEffect(() => {
		if (expiresAtMs === undefined || controlledNowMs !== undefined || selected !== undefined) {
			setClockMs(undefined);
			return;
		}
		const tick = () => {
			const current = Date.now();
			setClockMs(current);
			return current >= expiresAtMs;
		};
		if (tick()) return;
		const id = window.setInterval(() => {
			if (tick()) window.clearInterval(id);
		}, 1000);
		return () => window.clearInterval(id);
	}, [expiresAtMs, controlledNowMs, selected]);

	const currentMs = controlledNowMs ?? clockMs;
	const remainingMs =
		expiresAtMs !== undefined && currentMs !== undefined ? Math.max(0, expiresAtMs - currentMs) : undefined;
	const isExpired = selected === undefined && remainingMs !== undefined && remainingMs <= 0;
	const isUrgent = !isExpired && remainingMs !== undefined && remainingMs > 0 && remainingMs < 120_000;
	const locked = selected !== undefined || isExpired;

	const upgraded = risk !== undefined || expiresAt !== undefined || allowAlways !== undefined;
	const showAlwaysAllow = allowAlways === true && risk !== "high";
	const agent = AgentSlugSchema.safeParse(
		squadmates && Object.hasOwn(squadmates, request.bot) ? squadmates[request.bot] : undefined,
	);

	const choose = async (next: "approve" | "reject", scope?: ApprovalCardDecisionScope) => {
		if (locked || disabled || pending) return;
		if (expiresAtMs !== undefined) {
			const decisionMs = controlledNowMs ?? Date.now();
			if (decisionMs >= expiresAtMs) {
				setClockMs(decisionMs);
				return;
			}
		}
		setPending(true);
		try {
			const command = approvalDecisionCommand(request, next);
			const result =
				next === "approve" ? await onDecision?.(command, { scope: scope ?? "once" }) : await onDecision?.(command);
			if (result !== false) {
				setLocalDecision(next);
				if (next === "approve") setLocalScope(scope ?? "once");
			}
		} catch {
			return;
		} finally {
			setPending(false);
		}
	};

	const defaults: ApprovalCardLabels =
		locale === "ar"
			? {
					approve: "موافقة",
					decline: "رفض",
					approved: "تمت الموافقة",
					declined: "تم الرفض",
					limit: "الحد",
					amount: "المبلغ",
					task: "المهمة",
					allowOnce: "السماح مرة واحدة",
					alwaysAllow: "السماح دائمًا",
					deny: "رفض",
					allowedOnce: "تم السماح مرة واحدة",
					allowedAlways: "مسموح دائمًا · حُفظت القاعدة",
					denied: "تم الرفض",
					riskLow: "مخاطرة منخفضة",
					riskMedium: "مخاطرة متوسطة",
					riskHigh: "مخاطرة عالية",
					expiresIn: "تنتهي خلال",
					expired: "انتهت المهلة",
					expiredOutcome: "انتهت المهلة · أُلغي الإجراء",
				}
			: {
					approve: "Approve",
					decline: "Decline",
					approved: "Approved",
					declined: "Declined",
					limit: "Limit",
					amount: "Amount",
					task: "Task",
					allowOnce: "Allow once",
					alwaysAllow: "Always allow",
					deny: "Deny",
					allowedOnce: "Allowed once",
					allowedAlways: "Always allowed · rule saved",
					denied: "Denied",
					riskLow: "Low risk",
					riskMedium: "Medium risk",
					riskHigh: "High risk",
					expiresIn: "Expires in",
					expired: "Expired",
					expiredOutcome: "Expired · action canceled",
				};
	const labels = { ...defaults, ...labelOverrides };

	const actionTitle = actionLabels[request.action] ?? request.action;
	const amountSuffix = request.amount !== null ? ` (${formatMillionths(request.amount, locale)})` : "";
	const taskSuffix = request.taskId ? `, ${labels.task} ${request.taskId}` : "";
	const confirmEffect = `${actionTitle}${amountSuffix}${taskSuffix}`;
	const confirmApprove = locale === "ar" ? `الموافقة على ${confirmEffect}` : `Approve ${confirmEffect}`;
	const confirmAlways = locale === "ar" ? `السماح دائمًا بـ ${confirmEffect}` : `Always allow ${confirmEffect}`;
	const confirmReject = locale === "ar" ? `رفض ${confirmEffect}` : `Decline ${confirmEffect}`;

	// A labelled rule names the limit, so it replaces the generic "Limit" word.
	const ruleLabel = request.rule === null ? undefined : ruleLabels[request.rule];
	const riskLabel =
		risk === "low"
			? labels.riskLow
			: risk === "medium"
				? labels.riskMedium
				: risk === "high"
					? labels.riskHigh
					: undefined;

	const headerActions =
		risk !== undefined || (expiresAtMs !== undefined && currentMs !== undefined) ? (
			<div className="ts-approval-card__head-end">
				{expiresAtMs !== undefined && currentMs !== undefined && (
					<span
						className="ts-approval-card__expiry"
						data-state={isExpired ? "expired" : isUrgent ? "urgent" : "active"}
					>
						<svg
							aria-hidden="true"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d={ICON_PATHS.clock} />
						</svg>
						<span>
							{isExpired ? (
								labels.expired
							) : (
								<>
									{labels.expiresIn} <bdi dir="ltr">{formatRemaining(remainingMs ?? 0, locale)}</bdi>
								</>
							)}
						</span>
					</span>
				)}
				{risk !== undefined && riskLabel && <Badge tone={RISK_TONE[risk]}>{riskLabel}</Badge>}
			</div>
		) : undefined;

	const approveOutcomeText = upgraded
		? selectedScope === "always"
			? labels.allowedAlways
			: labels.allowedOnce
		: labels.approved;
	const rejectOutcomeText = upgraded ? labels.denied : labels.declined;

	return (
		<Card
			className={["ts-approval-card", risk === "high" && "ts-approval-card--high"].filter(Boolean).join(" ")}
			data-risk={risk}
			variant="inset"
			title={actionTitle}
			actions={headerActions}
		>
			<AutoHeight className="ts-approval-card__details">
				{agent.success || request.taskId ? (
					<div className="ts-approval-card__meta">
						{agent.success && (
							<span className="ts-approval-card__agent">
								<Squadmate
									agent={agent.data}
									state={selected === "approve" ? "done" : locked ? "idle" : "waiting"}
									size={20}
									locale={locale}
								/>
								{squadmateCharacterName(agent.data, locale)}
							</span>
						)}
						{request.taskId && (
							<span className="ts-approval-card__task">
								{labels.task}: <bdi dir="ltr">{request.taskId}</bdi>
							</span>
						)}
					</div>
				) : null}
				<p className="ts-approval-card__content">{isolateCurrency(request.content)}</p>
				{(request.amount !== null || ruleLabel !== undefined || request.limit !== null) && (
					<p className="ts-approval-card__limit">
						{request.amount !== null && (
							<span>
								<span>{labels.amount} </span>
								<strong className="ts-approval-card__amount">
									{isolateCurrency(formatMillionths(request.amount, locale))}
								</strong>
							</span>
						)}
						{(ruleLabel !== undefined || request.limit !== null) && (
							<span>
								{request.limit === null
									? ruleLabel
									: isolateCurrency(`${ruleLabel ?? labels.limit} ${formatMillionths(request.limit, locale)}`)}
							</span>
						)}
					</p>
				)}
				<div className="ts-approval-card__footer">
					{selected && (
						<span
							className="ts-approval-card__outcome ts-motion-mark"
							data-decision={selected}
							data-ts-play={animateOutcome ? "" : undefined}
						>
							<svg
								aria-hidden="true"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.7"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								{selected === "approve" ? (
									<path data-ts-stroke="" pathLength={1} d="m3 8 3 3 7-7" />
								) : (
									<>
										<path data-ts-stroke="" pathLength={1} d="m4 4 8 8" />
										<path data-ts-stroke="" pathLength={1} d="m12 4-8 8" />
									</>
								)}
							</svg>
							{selected === "approve" ? approveOutcomeText : rejectOutcomeText}
						</span>
					)}
					{isExpired && (
						<span className="ts-approval-card__outcome" data-decision="expired">
							<svg
								aria-hidden="true"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d={ICON_PATHS.clock} />
							</svg>
							{labels.expiredOutcome}
						</span>
					)}
					{upgraded ? (
						<>
							<Button
								pill
								size="md"
								disabled={disabled || pending || locked}
								aria-describedby={describedBy}
								data-agent-confirm={confirmApprove}
								onClick={() => choose("approve", "once")}
							>
								{labels.allowOnce}
							</Button>
							{showAlwaysAllow && (
								<Button
									pill
									size="md"
									variant="soft"
									disabled={disabled || pending || locked}
									aria-describedby={describedBy}
									data-agent-confirm={confirmAlways}
									onClick={() => choose("approve", "always")}
								>
									{labels.alwaysAllow}
								</Button>
							)}
							<Button
								pill
								size="md"
								variant="outline"
								disabled={disabled || pending || locked}
								aria-describedby={describedBy}
								data-agent-confirm={confirmReject}
								onClick={() => choose("reject")}
							>
								{labels.deny}
							</Button>
						</>
					) : (
						<>
							<Button
								pill
								size="md"
								disabled={disabled || pending || locked}
								aria-describedby={describedBy}
								data-agent-confirm={confirmApprove}
								onClick={() => choose("approve", "once")}
							>
								{labels.approve}
							</Button>
							<Button
								pill
								size="md"
								variant="soft"
								disabled={disabled || pending || locked}
								aria-describedby={describedBy}
								data-agent-confirm={confirmReject}
								onClick={() => choose("reject")}
							>
								{labels.decline}
							</Button>
						</>
					)}
				</div>
				{note && (
					<p className="ts-approval-card__hint" id={noteId}>
						{note}
					</p>
				)}
				{alwaysAllowHint && showAlwaysAllow && !locked && (
					<p className="ts-approval-card__hint">{alwaysAllowHint}</p>
				)}
			</AutoHeight>
		</Card>
	);
}
