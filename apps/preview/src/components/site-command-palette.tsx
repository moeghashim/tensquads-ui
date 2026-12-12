import { Link } from "@tanstack/react-router";
import {
	Button,
	type CommandPaletteGroup,
	Dialog,
	DialogBackdrop,
	DialogContent,
	DialogTitle,
	useCommandPaletteShortcut,
} from "@tensquads/ui/react";
import {
	Command,
	CommandGroup,
	CommandGroupLabel,
	CommandInput,
	CommandItem,
	CommandList,
} from "@ui-sdk/react/command";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "../state";
import { componentExample, type GalleryTask } from "../task-index";
import { resultCount, score } from "../task-search";
import { useCloseDocsDrawer } from "./docs-drawer-context";
import { SearchRecovery } from "./search-recovery";
import { tryExampleEvent } from "./site-page-commands";
import { getSiteSearchLabels } from "./site-shell-data";
import { reason, TaskPreview } from "./task-preview";

import "../styles/task-search.css";
import "../styles/templates.css";

export type SiteCommandGroup = Omit<CommandPaletteGroup, "items"> & {
	items: readonly (CommandPaletteGroup["items"][number] & { task?: GalleryTask })[];
};

function rankSiteCommands(groups: readonly SiteCommandGroup[], query: string) {
	return groups
		.flatMap((group) =>
			group.items.map((item) => {
				const { task } = item;
				return {
					item,
					task,
					source: group,
					group: group.label,
					rank: score(query, item.label, task, item.keywords),
				};
			}),
		)
		.filter((row) => row.rank)
		.sort((a, b) => b.rank - a.rank);
}

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	groups: SiteCommandGroup[];
	locale: Locale;
	search: Record<string, unknown>;
};
export function SiteCommandPalette(props: Props) {
	useCommandPaletteShortcut(() => props.onOpenChange(true));
	return <GalleryCommandDialog {...props} labels={getSiteSearchLabels(props.locale)} />;
}

export function GalleryCommandDialog({
	open,
	onOpenChange,
	groups,
	primaryGroups = [],
	labels,
	locale,
	search,
}: Props & {
	primaryGroups?: readonly CommandPaletteGroup[];
	labels: ReturnType<typeof getSiteSearchLabels>;
}) {
	const closeDrawer = useCloseDocsDrawer();
	const [query, setQuery] = useState("");
	const [highlight, setHighlight] = useState<string | null>(null);
	const input = useRef<HTMLInputElement>(null);
	const trigger = useRef<HTMLElement | null>(null);
	const openRef = useRef(open);
	openRef.current = open;
	const returnFocus = () => {
		const target = trigger.current;
		return target?.isConnected && target !== document.body
			? target
			: document.querySelector<HTMLButtonElement>(".site-search-button");
	};
	useEffect(() => {
		const remember = () => {
			if (!openRef.current && document.activeElement instanceof HTMLElement)
				trigger.current = document.activeElement;
		};
		remember();
		document.addEventListener("focusin", remember);
		return () => document.removeEventListener("focusin", remember);
	}, []);
	const ar = locale === "ar";
	const close = () => {
		onOpenChange(false);
		setQuery("");
		setHighlight(null);
	};
	const results = [...rankSiteCommands(primaryGroups, query), ...rankSiteCommands(groups, query)];
	const current = results.find((row) => row.item.id === highlight) ?? results[0];
	const task = current?.task;
	const guide = task?.kind === "component" ? (task.example ? task : componentExample(task.name)) : undefined;
	const reset = () => {
		setQuery("");
		setHighlight(null);
		input.current?.focus();
	};
	function option(item: SiteCommandGroup["items"][number], group: string) {
		const support = item.task ? (item.task.kind === "page" ? "" : reason(item.task, locale)) : group;
		return (
			<CommandItem
				key={item.id}
				value={item.id}
				label={item.label}
				aria-description={[support, ...(item.hint ?? [])].filter(Boolean).join(" ") || undefined}
			>
				<span>
					<strong>
						{item.icon && <span aria-hidden="true">{item.icon}</span>}
						<bdi>{item.label}</bdi>
						{item.hint && (
							<span className="task-search__keys" aria-hidden="true">
								{item.hint.map((key) => (
									<kbd key={key}>{key}</kbd>
								))}
							</span>
						)}
					</strong>
					{support && <small aria-hidden="true">{support}</small>}
				</span>
			</CommandItem>
		);
	}
	return (
		<Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
			<DialogBackdrop className="ts-command-palette__backdrop" />
			<DialogContent className="ts-command-palette task-search" finalFocus={returnFocus}>
				<DialogTitle className="ts-command-palette__title">{labels.title}</DialogTitle>
				<Command
					dir={ar ? "rtl" : "ltr"}
					loop
					filter={false}
					announcement={() => null}
					query={query}
					onQueryChange={(value) => {
						setQuery(value);
						setHighlight(null);
					}}
					value={current?.item.id ?? null}
					onValueChange={setHighlight}
					onKeyDown={(event) => {
						if (event.key === "Escape") {
							event.preventDefault();
							close();
						}
					}}
					onAction={(id) => {
						const row = results.find((row) => row.item.id === id);
						if (row) {
							row.item.onSelect();
							close();
						}
					}}
				>
					<div className="ts-command-palette__search">
						<svg aria-hidden="true" viewBox="0 0 24 24">
							<circle cx="10.8" cy="10.8" r="6.8" />
							<path d="m16 16 5 5" />
						</svg>
						<CommandInput ref={input} aria-label={labels.placeholder} placeholder={labels.placeholder} />
						<span role="status" aria-live="polite">
							{resultCount(results.length, locale)}
						</span>
						<kbd>Esc</kbd>
					</div>
					<div className="task-search__body">
						<CommandList className="ts-command-palette__list" aria-label={labels.title}>
							{query.trim()
								? results.map(({ item, group }) => option(item, group))
								: [...primaryGroups, ...groups].map((group) => (
										<CommandGroup key={group.id}>
											<CommandGroupLabel>{group.label}</CommandGroupLabel>
											{group.items.map((item) => option(item, group.label))}
										</CommandGroup>
									))}
						</CommandList>
						{current ? (
							<section className="task-search__preview" aria-label={ar ? "معاينة" : "Preview"}>
								<div>
									<small>{current.group}</small>
									<h2>
										<bdi>{current.item.label}</bdi>
									</h2>
								</div>
								{task && (
									<>
										{task.kind !== "page" && <p>{reason(task, locale)}</p>}
										<TaskPreview task={task} locale={locale} />
									</>
								)}
								<div className="task-search__actions">
									{guide && (
										<Button
											size="sm"
											render={
												<Link
													to={guide.route as never}
													search={{ ...search, example: guide.example } as never}
													onClick={(event) => {
														if (
															event.button !== 0 ||
															event.metaKey ||
															event.ctrlKey ||
															event.shiftKey ||
															event.altKey
														)
															return;
														window.dispatchEvent(
															new CustomEvent(tryExampleEvent, { detail: guide.name }),
														);
														closeDrawer();
														close();
													}}
												/>
											}
										>
											{ar ? "تجربة المثال" : "Try it"}
										</Button>
									)}
									<Button
										size="sm"
										variant="outline"
										onClick={() => {
											current.item.onSelect();
											close();
										}}
									>
										{primaryGroups.includes(current.source) ? (ar ? "تشغيل" : "Run") : ar ? "فتح" : "Open"}{" "}
										<bdi>{current.item.label}</bdi>
									</Button>
								</div>
							</section>
						) : (
							<SearchRecovery query={query} locale={locale} search={search} onFollow={close} onClear={reset} />
						)}
					</div>
					<div className="ts-command-palette__footer">
						<span>
							<kbd>↑↓</kbd> {labels.navigate}
						</span>
						<span>
							<kbd>Enter</kbd> {labels.select}
						</span>
						<span>
							<kbd>Esc</kbd> {labels.close}
						</span>
					</div>
				</Command>
			</DialogContent>
		</Dialog>
	);
}
