import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "../state";
import { resultCount } from "../task-search";
import { useCloseDocsDrawer } from "./docs-drawer-context";

export type DocsSidebarItem = {
	id: string;
	label: string;
	to: string;
	params?: Record<string, string>;
	search?: Record<string, unknown>;
	active?: boolean;
	dir?: "ltr" | "rtl";
};

export type DocsSidebarGroup = {
	id: string;
	label: string;
	count: string;
	items: readonly DocsSidebarItem[];
	defaultOpen?: boolean;
	to?: string;
	search?: Record<string, unknown>;
	active?: boolean;
};

export type DocsSidebarProps = {
	jumps?: React.ReactNode;
	allLink?: {
		label: string;
		count: string;
		to: string;
		search?: Record<string, unknown>;
		active?: boolean;
	};
	filter?: {
		locale: Locale;
		value: string;
		onChange: (value: string) => void;
		placeholder: string;
		ariaLabel: string;
		shortcut?: string;
	};
	groups?: readonly DocsSidebarGroup[];
	flatItems?: readonly DocsSidebarItem[];
	navLabel: string;
	onNavigate?: () => void;
};

function SearchIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 24 24">
			<circle cx="10.8" cy="10.8" r="6.8" />
			<path d="m16 16 5 5" />
		</svg>
	);
}

function ChevronEndIcon() {
	return (
		<span className="sl-sidebar__group-chev sl-flip-rtl" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m9 6 6 6-6 6" />
			</svg>
		</span>
	);
}

function ChevronDownIcon() {
	return (
		<span className="sl-sidebar__group-chev" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m6 9 6 6 6-6" />
			</svg>
		</span>
	);
}

export function DocsSidebar({ jumps, allLink, filter, groups, flatItems, navLabel, onNavigate }: DocsSidebarProps) {
	const closeDrawer = useCloseDocsDrawer();
	const filterInputRef = useRef<HTMLInputElement | null>(null);
	const activeGroupId = groups?.find((group) => group.active || group.items.some((item) => item.active))?.id;
	const filterActive = Boolean(filter?.value.trim());

	const [openGroups, setOpenGroups] = useState<Set<string>>(() => {
		const initial = new Set<string>();
		if (groups) {
			for (const group of groups) {
				if (group.defaultOpen || group.id === activeGroupId) initial.add(group.id);
			}
		}
		return initial;
	});

	useEffect(() => {
		if (!activeGroupId) return;
		setOpenGroups((prev) => (prev.has(activeGroupId) ? prev : new Set([...prev, activeGroupId])));
	}, [activeGroupId]);

	const shortcutKey = filter?.shortcut;
	useEffect(() => {
		if (!shortcutKey) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
			if (event.key !== shortcutKey) return;
			const target = event.target as HTMLElement | null;
			if (
				target &&
				(target.tagName === "INPUT" ||
					target.tagName === "TEXTAREA" ||
					target.tagName === "SELECT" ||
					target.isContentEditable)
			) {
				return;
			}
			const input = filterInputRef.current;
			if (!input) return;
			const rect = input.getBoundingClientRect();
			if (rect.width === 0 || rect.height === 0) return;
			event.preventDefault();
			input.focus();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [shortcutKey]);

	const handleSelect = () => {
		onNavigate?.();
		closeDrawer();
	};

	const toggleGroup = (id: string) => {
		setOpenGroups((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	return (
		<>
			{filter && (
				<div className="sl-sidebar-search">
					<SearchIcon />
					<input
						ref={filterInputRef}
						type="search"
						value={filter.value}
						onChange={(event) => filter.onChange(event.target.value)}
						placeholder={filter.placeholder}
						aria-label={filter.ariaLabel}
					/>
					{filter.shortcut && (
						<kbd className="sl-sidebar-search__kbd" dir="ltr">
							{filter.shortcut}
						</kbd>
					)}
				</div>
			)}
			{filter && <div role="status">{filterActive ? resultCount(flatItems?.length ?? 0, filter.locale) : ""}</div>}
			{!filterActive && jumps}
			{allLink && (
				<Link
					className="sl-sidebar__all"
					to={allLink.to as never}
					search={allLink.search as never}
					activeOptions={{ exact: true, includeSearch: true }}
					aria-current={allLink.active ? "page" : undefined}
					onClick={handleSelect}
				>
					<span>{allLink.label}</span>
					<span className="sl-sidebar__count">{allLink.count}</span>
				</Link>
			)}
			<nav className="sl-sidebar__groups" aria-label={navLabel}>
				{groups?.map((group) => {
					const expanded = (filterActive && group.items.length > 0) || openGroups.has(group.id);
					return (
						<div className={expanded ? "sl-sidebar__group is-open" : "sl-sidebar__group"} key={group.id}>
							{group.to ? (
								<Link
									className="sl-sidebar__group-head"
									to={group.to as never}
									search={group.search as never}
									activeOptions={{ exact: true, includeSearch: true }}
									aria-current={group.active ? "page" : undefined}
									onClick={handleSelect}
								>
									<span className="sl-sidebar__group-name">{group.label}</span>
									<span className="sl-sidebar__count">{group.count}</span>
									{expanded ? <ChevronDownIcon /> : <ChevronEndIcon />}
								</Link>
							) : (
								<button
									type="button"
									className="sl-sidebar__group-head"
									aria-expanded={expanded}
									onClick={() => toggleGroup(group.id)}
								>
									<span className="sl-sidebar__group-name">{group.label}</span>
									<span className="sl-sidebar__count">{group.count}</span>
									{expanded ? <ChevronDownIcon /> : <ChevronEndIcon />}
								</button>
							)}
							{expanded && (
								<ul className="sl-sidebar__list">
									{group.items.map((item) => (
										<li key={item.id}>
											<Link
												to={item.to as never}
												params={item.params as never}
												search={item.search as never}
												aria-current={item.active ? "page" : undefined}
												dir={item.dir}
												onClick={handleSelect}
											>
												{item.label}
											</Link>
										</li>
									))}
								</ul>
							)}
						</div>
					);
				})}
				{flatItems && flatItems.length > 0 && (
					<ul className="sl-sidebar__flat-list">
						{flatItems.map((item) => (
							<li key={item.id}>
								<Link
									to={item.to as never}
									params={item.params as never}
									search={item.search as never}
									activeOptions={{ exact: true, includeSearch: true }}
									aria-current={item.active ? "page" : undefined}
									dir={item.dir}
									onClick={handleSelect}
								>
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				)}
			</nav>
		</>
	);
}
