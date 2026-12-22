"use client";

import {
	ApprovalCard,
	Badge,
	BarChart,
	Button,
	Card,
	Dialog,
	DialogBackdrop,
	DialogContent,
	DialogTitle,
	DialogTrigger,
	Input,
	PageHeader,
	Squadmate,
	StatTile,
	TaskQueue,
	type TaskQueueItem,
	ThemeToggle,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { type FormEvent, useState } from "react";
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
	const shown = choice.shown;
	const copy = data[shown];
	const changeLocale = () => {
		const next = shown === "en" ? "ar" : "en";
		setChoice({ from: locale, shown: next });
		document.documentElement.lang = next;
		document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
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
	const [asking, setAsking] = useState(false);

	const tag = shown === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const money = (value: number) =>
		new Intl.NumberFormat(tag, {
			style: "currency",
			currency: "USD",
			minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
		}).format(value);
	const percent = new Intl.NumberFormat(tag, { style: "percent" });
	const change = new Intl.NumberFormat(tag, { style: "percent", signDisplay: "always" });
	const format = { money, number: new Intl.NumberFormat(tag).format, percent: percent.format };
	const end = Date.parse(copy.today);
	const date = (time: number, options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(tag, { ...options, timeZone: "UTC" }).format(time);
	const { sales } = copy.chart;
	const total = sales.reduce((sum, value) => sum + value, 0);

	const words = new Map([...copy.tasks, copy.decision.task].map((task) => [task.id, task]));
	const queue = tasks.map((task) => {
		const word = words.get(task.id);
		return word ? { ...task, title: word.title, step: word.step, meta: word.meta } : { ...task, meta: copy.ask.meta };
	});

	const ask = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const title = String(new FormData(event.currentTarget).get("request")).trim();
		if (!title) return;
		setTasks((all) => [...all, { id: `ask-${all.length}`, agent: "petra", title, state: "queued" }]);
		setAsking(false);
	};

	return (
		<section className="owner-home">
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
							<Dialog open={asking} onOpenChange={setAsking}>
								<DialogTrigger render={<Button />}>{copy.ask.button}</DialogTrigger>
								<DialogBackdrop />
								<DialogContent>
									<DialogTitle>{copy.ask.title}</DialogTitle>
									<form className="owner-home__ask" onSubmit={ask}>
										<Input name="request" aria-label={copy.ask.label} placeholder={copy.ask.label} />
										<Button type="submit">{copy.ask.send}</Button>
									</form>
								</DialogContent>
							</Dialog>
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
						delta={{ text: change.format(stat.change), tone: stat.change < 0 ? "negative" : "positive" }}
						foot={stat.foot}
					/>
				))}
			</div>

			<div className="owner-home__grid">
				<Card className="owner-home__decision" title={copy.decision.heading}>
					<ApprovalCard
						locale={shown}
						decision={decision}
						squadmates={{ [copy.decision.agent]: copy.decision.agent }}
						actionLabels={{ order: copy.decision.title }}
						ruleLabels={{ limit: copy.decision.limitLabel }}
						request={{
							approvalId: "owner-decision",
							action: "order",
							content: copy.decision.reason,
							contentHash: "sample",
							rule: "limit",
							limit: millionths(copy.decision.limit),
							amount: millionths(copy.decision.amount),
							bot: copy.decision.agent,
							taskId: "",
						}}
						onDecision={(command) => {
							setDecision(command.decision);
							if (command.decision === "approve") setTasks((all) => [...all, copy.decision.task]);
						}}
					/>
				</Card>
				<Card
					className="owner-home__chart"
					title={copy.chart.title}
					subtitle={`${money(total)} ${copy.chart.total}`}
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
		</section>
	);
}
