"use client";

import {
	ApprovalCard,
	AskBar,
	Badge,
	BarChart,
	Button,
	Card,
	PageHeader,
	Squadmate,
	StatTile,
	TaskQueue,
	type TaskQueueItem,
	ThemeToggle,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useEffect, useRef, useState } from "react";
import { type OwnerHomeData, ownerHomeData } from "./data";

export type OwnerHomeProps = {
	data?: Record<Locale, OwnerHomeData>;
	locale?: Locale;
	onLocaleChange?: (locale: Locale) => void;
	theme?: "light" | "dark";
	onThemeChange?: (theme: "light" | "dark") => void;
};

export function OwnerHome({ data = ownerHomeData, locale = "en", onLocaleChange, ...appearance }: OwnerHomeProps) {
	const [choice, setChoice] = useState({ from: locale, shown: locale });
	if (choice.from !== locale) setChoice({ from: locale, shown: locale });
	const { shown } = choice;
	useEffect(() => {
		const root = document.documentElement;
		root.lang = shown;
		root.dir = shown === "ar" ? "rtl" : "ltr";
	}, [shown]);

	const copy = data[shown];
	const changeLocale = () => {
		const next = shown === "en" ? "ar" : "en";
		setChoice({ from: locale, shown: next });
		onLocaleChange?.(next);
	};

	return (
		<Home
			key={JSON.stringify([copy.id, copy.decision.task.id])}
			copy={copy}
			shown={shown}
			changeLocale={changeLocale}
			{...appearance}
		/>
	);
}

const millionths = (value: number) => Math.round(value * 1_000_000);

function Home({
	copy,
	shown,
	changeLocale,
	theme,
	onThemeChange,
}: Pick<OwnerHomeProps, "theme" | "onThemeChange"> & {
	copy: OwnerHomeData;
	shown: Locale;
	changeLocale: () => void;
}) {
	const [tasks, setTasks] = useState<TaskQueueItem[]>(copy.tasks);
	const [decision, setDecision] = useState<"approve" | "reject">();
	const [asked, setAsked] = useState<{ id: string; announcement: string }>();
	const home = useRef<HTMLElement>(null);

	useEffect(() => {
		if (!asked) return;
		// A queued task is a row. With an empty queue it starts at once, and its buttons carry the ID.
		const row = home.current?.querySelector<HTMLElement>(
			`[data-ts-layout-key="${asked.id}"], [data-task-id="${asked.id}"]`,
		);
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		row?.scrollIntoView?.({ block: "center", behavior: reduced ? "auto" : "smooth" });
	}, [asked]);

	const tag = shown === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const money = (value: number) =>
		new Intl.NumberFormat(tag, {
			style: "currency",
			currency: "USD",
			minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
		}).format(value);
	const percent = new Intl.NumberFormat(tag, { style: "percent" });
	const change = new Intl.NumberFormat(tag, { style: "percent", signDisplay: "exceptZero" });
	const format = { money, number: new Intl.NumberFormat(tag).format, percent: percent.format };
	const end = Date.parse(copy.today);
	const date = (time: number, options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(tag, { ...options, timeZone: "UTC" }).format(time);
	const { sales } = copy.chart;
	const total = sales.reduce((sum, value) => sum + value, 0);

	const { decision: order, ask: request } = copy;
	const words = new Map([...copy.tasks, order.task].map((task) => [task.id, task]));
	const queue = tasks.map((task) => {
		const word = words.get(task.id);
		return word ? { ...task, title: word.title, step: word.step, meta: word.meta } : { ...task, meta: request.meta };
	});

	const ask = (title: string) => {
		let id = `ask-${tasks.length}`;
		while (words.has(id) || tasks.some((task) => task.id === id)) id += "-";
		setTasks((all) => [...all, { id, agent: "petra", title, state: "queued" }]);
		setAsked({ id, announcement: `${request.added}: ${title}` });
	};

	return (
		<section className="owner-home" ref={home}>
			<div className="owner-home__head">
				<Squadmate agent="petra" state={decision ? "running" : "waiting"} size={56} animated locale={shown} />
				<PageHeader
					title={copy.title}
					subtitle={<span role="status">{copy.petra[decision ?? "waiting"]}</span>}
					meta={
						<>
							<span>{date(end, { weekday: "long", day: "numeric", month: "long" })}</span>
							<Badge>{copy.sample}</Badge>
						</>
					}
					actions={
						<>
							<Button variant="ghost" lang={shown === "en" ? "ar" : "en"} onClick={changeLocale}>
								{copy.language}
							</Button>
							<ThemeToggle value={theme} onValueChange={onThemeChange} locale={shown} />
						</>
					}
				/>
			</div>

			<div className="ts-stat-grid owner-home__stats">
				{copy.stats.map((stat) => (
					<StatTile
						key={stat.label}
						label={stat.label}
						value={format[stat.format](stat.value)}
						unit={stat.unit}
						delta={{
							text: change.format(stat.change),
							tone: stat.change < 0 ? "negative" : stat.change > 0 ? "positive" : "neutral",
						}}
						foot={stat.foot}
					/>
				))}
			</div>

			<div className="owner-home__grid">
				<Card className="owner-home__decision" title={order.heading}>
					<ApprovalCard
						locale={shown}
						decision={decision}
						squadmates={{ [order.agent]: order.agent }}
						actionLabels={{ order: order.title }}
						ruleLabels={{ limit: order.limitLabel }}
						request={{
							approvalId: "owner-decision",
							action: "order",
							content: order.reason,
							contentHash: "sample",
							rule: "limit",
							limit: millionths(order.limit),
							amount: millionths(order.amount),
							bot: order.agent,
							taskId: "",
						}}
						onDecision={(command) => {
							setDecision(command.decision);
							if (command.decision === "approve") setTasks((all) => [...all, order.task]);
						}}
					/>
				</Card>
				<Card
					className="owner-home__chart"
					title={copy.chart.title}
					// Keeps "US$" in that order inside an Arabic sentence.
					subtitle={`${money(total).replace("US$", "\u2066US$\u2069")} ${copy.chart.total}`}
				>
					<BarChart
						label={copy.chart.title}
						locale={shown}
						formatValue={money}
						points={sales.map((value, index) => ({
							label: date(end - (sales.length - 1 - index) * 86_400_000, { day: "numeric", month: "short" }),
							value,
						}))}
					/>
				</Card>
				<TaskQueue
					className="owner-home__tasks"
					title={copy.tasksTitle}
					locale={shown}
					concurrency={1}
					tasks={queue}
					onTasksChange={setTasks}
				/>
			</div>

			<div className="ts-visually-hidden" role="status">
				{/* A new node for each request, so that the same words are read again. */}
				{asked && <span key={asked.id}>{asked.announcement}</span>}
			</div>
			<AskBar locale={shown} onSend={ask} />
		</section>
	);
}
