import { Link } from "@tanstack/react-router";
import {
	ApprovalCard,
	Badge,
	Button,
	Card,
	ChatReply,
	Chip,
	DataTable,
	type DateRange,
	DateRangePicker,
	Distribution,
	Squadmate,
	StatTile,
	StatusCell,
	Switch,
	SwitchThumb,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../../../../packages/ui/src/icons/Icon";
import { formatNumber, formatSar, homeCopy } from "../copy/home";
import type { Locale } from "../state";

const defaultRange: DateRange = { start: "2026-11-01", end: "2026-11-26" };
const datePresetRanges: readonly DateRange[] = [
	{ start: "2026-11-20", end: "2026-11-26" },
	{ start: "2026-11-13", end: "2026-11-26" },
	{ start: "2026-11-01", end: "2026-11-26" },
];

const wallSquad = [
	{ slug: "petra", state: "done" },
	{ slug: "pisa", state: "running" },
	{ slug: "kyoto", state: "waiting" },
	{ slug: "zurich", state: "idle" },
] as const;

const revenueSeries = [18, 20, 17, 25, 23, 30, 34];

function countInclusiveDays(range: DateRange | null) {
	if (!range) return 0;
	const start = Date.parse(`${range.start}T00:00:00Z`);
	const end = Date.parse(`${range.end}T00:00:00Z`);
	if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
	return Math.round((end - start) / 86_400_000) + 1;
}

type WallProps = { locale: Locale; search: Record<string, unknown> };
export function HomeWall({ locale, search }: WallProps) {
	const copy = homeCopy[locale];
	const w = copy.wall;
	const [range, setRange] = useState<DateRange | null>(defaultRange);
	const [autoApprove, setAutoApprove] = useState(true);
	const [running, setRunning] = useState(true);
	const dayCount = countInclusiveDays(range);

	return (
		<section className="wall-wrap" aria-label={copy.wallLabel}>
			<div className="wall-grid">
				<div className="wall-col">
					<article className="ts-card wall-chat">
						<div className="wall-chat__head">
							<Squadmate agent="petra" state="idle" size={30} locale={locale} />
							<div className="wall-chat__who">
								<strong>{squadmateCharacterName("petra", locale)}</strong>
								<span>{w.chatTitle}</span>
							</div>
							<time>{w.chatTime}</time>
						</div>
						<div className="wall-chat__body">
							<ChatReply reply={w.chatBody} locale={locale} />
						</div>
						<div className="wall-squad-strip">
							{wallSquad.map(({ slug, state }) => (
								<span className="wall-mate-pill" key={slug}>
									<Squadmate agent={slug} state={state} size={20} locale={locale} />
									<span>{squadmateCharacterName(slug, locale)}</span>
								</span>
							))}
						</div>
					</article>

					<article className="ts-card wall-mini">
						<div className="wall-mini__row">
							<span className="wall-mini__label">{w.selectedRange}</span>
							{dayCount > 0 && <Badge>{w.daysLabel(dayCount)}</Badge>}
						</div>
						<DateRangePicker
							className="wall-mini__picker"
							aria-label={w.selectedRange}
							locale={locale}
							today="2026-11-26"
							min="2026-10-01"
							max="2026-12-31"
							value={range}
							onValueChange={(next) => setRange(next)}
							presets={w.datePresets.map((label, index) => ({ label, value: datePresetRanges[index]! }))}
						/>
					</article>

					<article className="ts-card wall-mini wall-rule">
						<div className="ts-switch-field wall-rule__switch">
							<span>{w.autoApprove}</span>
							<Switch checked={autoApprove} onCheckedChange={setAutoApprove} aria-label={w.autoApprove}>
								<SwitchThumb />
							</Switch>
						</div>
						<div className="wall-rule__chips">
							<Chip
								name={w.refundPolicy}
								icon={<Icon name="code" />}
								onClick={() => setAutoApprove((current) => !current)}
							/>
						</div>
					</article>
				</div>

				<div className="wall-col wall-col--approval">
					<RefundSample locale={locale} search={search} />

					<article className="ts-card wall-mini">
						<div className="wall-mini__row">
							<Badge tone="success">{w.done}</Badge>
							<span className="wall-mini__mono" dir="ltr">
								task-1041
							</span>
						</div>
						<p className="wall-mini__text">{w.reconciled}</p>
					</article>

					<article className="ts-card wall-mini wall-dist">
						<div className="wall-mini__row">
							<span className="wall-mini__label">{w.orderMix}</span>
							<span className="wall-mini__muted">{w.thisWeek}</span>
						</div>
						<Distribution label={w.orderMix} locale={locale} parts={[...w.mixParts]} />
					</article>
				</div>

				<div className="wall-col">
					<article className="ts-card wall-run">
						<header className="wall-run__head">
							<div className="wall-run__agent">
								<Squadmate
									agent="pisa"
									state={running ? "running" : "waiting"}
									size={32}
									locale={locale}
									animated={running}
								/>
								<div>
									<span className="wall-run__eyebrow">{w.runHeader}</span>
									<h3>{w.runTitle}</h3>
								</div>
							</div>
							<div className="wall-run__meta">
								<Badge tone={running ? "info" : "default"}>{running ? w.runRunning : w.runPaused}</Badge>
								<span>{w.runStep}</span>
							</div>
						</header>
						<ol className="wall-run__steps">
							{w.steps.map((step) => (
								<li className={`is-${step.state}`} key={step.id}>
									<span className="wall-run__dot" aria-hidden="true">
										{step.state === "done" && <Icon name="check" />}
									</span>
									<div className="wall-run__step-copy">
										<strong>{step.label}</strong>
										<span>{step.sub}</span>
									</div>
								</li>
							))}
						</ol>
						<footer className="wall-run__foot">
							<span>{w.runStarted}</span>
							<Button variant="soft" size="sm" pill onClick={() => setRunning((current) => !current)}>
								{running ? w.runStop : w.runResume}
							</Button>
						</footer>
					</article>

					<article className="ts-card wall-mini wall-wf">
						<div className="wall-mini__row">
							<span className="wall-wf__title">{w.workflowTitle}</span>
							<Badge tone="success">{w.workflowActive}</Badge>
						</div>
						<div className="wall-mini__row">
							<span className="wall-mate-pill">
								<Squadmate agent="kyoto" state="idle" size={18} locale={locale} />
								<span>{squadmateCharacterName("kyoto", locale)}</span>
							</span>
							<span className="wall-mini__muted">{w.workflowMeta}</span>
						</div>
					</article>
				</div>

				<div className="wall-col wall-col--stack">
					<StatTile
						className="wall-stat"
						label={w.statLabel}
						value={formatSar(24615, locale)}
						delta={{ text: w.statDelta, tone: "positive" }}
						foot={w.statFoot}
						series={revenueSeries}
					/>

					<Card
						className="wall-table-card"
						title={w.tableTitle}
						count={formatNumber(w.tableRows.length, locale)}
						flush
					>
						<DataTable
							caption={w.tableCaption}
							columns={[
								{ key: "order", label: w.tableCols.order, mono: true },
								{ key: "total", label: w.tableCols.total, align: "end" },
								{ key: "status", label: w.tableCols.status },
							]}
							rows={w.tableRows.map((row) => ({
								id: row.id,
								cells: {
									order: <bdi dir="ltr">{row.id}</bdi>,
									total: <span className="wall-table__num">{formatSar(row.amount, locale)}</span>,
									status: <StatusCell label={row.status} tone={row.tone} />,
								},
							}))}
						/>
					</Card>
				</div>
			</div>
		</section>
	);
}

function RefundSample({ locale, search }: WallProps) {
	const w = homeCopy[locale].wall;
	const [decision, setDecision] = useState<"approve" | "reject">();
	const trigger = useRef<HTMLButtonElement | null>(null);
	const receipt = useRef<HTMLElement>(null);
	useLayoutEffect(() => {
		if (decision) receipt.current?.focus();
		else trigger.current?.focus();
	}, [decision]);
	const outcome = decision === "approve" ? w.approved : w.declined;
	return (
		<div className="wall-approval">
			<div
				inert={!!decision}
				onClickCapture={(event) => {
					if (event.target instanceof Element) trigger.current = event.target.closest("button");
				}}
			>
				<ApprovalCard
					onDecision={(command) => {
						setDecision(command.decision);
						// Keep the sample editable when Undo reveals the same controls.
						return false;
					}}
					locale={locale}
					squadmates={{ "bot-petra": "petra" }}
					actionLabels={{ refund: w.approvalAction }}
					ruleLabels={{ refund_limit: w.approvalRule }}
					request={{
						approvalId: "home-approval-1042",
						action: "refund",
						content: w.approvalContent,
						contentHash: "sha256-home-1042",
						rule: "refund_limit",
						limit: null,
						amount: null,
						bot: "bot-petra",
						taskId: "task-1042",
					}}
				/>
			</div>
			{decision && (
				<article className="ts-card wall-receipt" tabIndex={-1} aria-label={outcome} ref={receipt}>
					<div className="wall-mini__row">
						<Squadmate agent="petra" state="done" size={32} locale={locale} />
						<Badge tone={decision === "approve" ? "success" : "default"}>{outcome}</Badge>
					</div>
					<strong>{w.approvalContent}</strong>
					<span>{w.sample}</span>
					<div className="wall-mini__row">
						<Button variant="soft" pill onClick={() => setDecision(undefined)}>
							{w.undo}
						</Button>
						<Link to="/components/$name" params={{ name: "ApprovalCard" }} search={search}>
							{w.learn}
						</Link>
					</div>
				</article>
			)}
		</div>
	);
}
