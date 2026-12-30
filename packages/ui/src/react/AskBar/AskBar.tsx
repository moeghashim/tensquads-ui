"use client";

import { type ComponentProps, useCallback, useEffect, useRef } from "react";
import type { AgentSlug, Locale } from "../../schemas/index.js";
import { ChatComposer } from "../Chat/Chat.js";
import { squadmateCharacterName } from "../Squadmate/labels.js";
import { Squadmate } from "../Squadmate/Squadmate.js";

export type AskBarProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> & {
	onSend: (question: string) => void;
	placeholder?: string;
	label?: string;
	squadmate?: AgentSlug;
	locale?: Locale;
	busy?: boolean;
	disabled?: boolean;
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	floating?: boolean;
};

export function AskBar({
	onSend,
	placeholder,
	label,
	squadmate = "petra",
	locale = "en",
	busy,
	disabled,
	value,
	defaultValue,
	onValueChange,
	floating = true,
	className,
	ref: hostRef,
	...props
}: AskBarProps) {
	const barRef = useRef<HTMLDivElement>(null);
	const spaceRef = useRef<HTMLDivElement>(null);
	const setRef = useCallback(
		(node: HTMLDivElement | null) => {
			barRef.current = node;
			if (typeof hostRef === "function") return hostRef(node);
			if (hostRef) hostRef.current = node;
		},
		[hostRef],
	);
	const name = squadmateCharacterName(squadmate, locale);
	const fallback = locale === "ar" ? `اسأل ${name}` : `Ask ${name}`;

	useEffect(() => {
		const bar = barRef.current;
		const space = spaceRef.current;
		if (!floating || !bar || !space) return;
		const doc = bar.ownerDocument;
		const view = doc.defaultView;
		// A browser does not scroll to a focused control that is in view but under a fixed box.
		const reveal = (target: EventTarget | null) => {
			if (!view || !(target instanceof HTMLElement) || bar.contains(target)) return;
			// Only for the keyboard: a scroll between press and release would lose a click.
			if (!target.matches(":focus-visible")) return;
			const box = target.getBoundingClientRect();
			const cover = bar.getBoundingClientRect();
			if (box.bottom <= cover.top || box.top >= cover.bottom) return;
			if (box.left >= cover.right || box.right <= cover.left) return;
			// The bottom of the box that scrolls the control: the window, or a scrolling parent that ends above it.
			let end = view.innerHeight;
			for (let parent = target.parentElement; parent; parent = parent.parentElement) {
				if (parent.scrollHeight <= parent.clientHeight) continue;
				if (!/auto|scroll/.test(view.getComputedStyle(parent).overflowY)) continue;
				end = Math.min(end, parent.getBoundingClientRect().bottom);
				break;
			}
			const margin = target.style.scrollMarginBlockEnd;
			const gap = Number.parseFloat(view.getComputedStyle(space).paddingBlockStart) || 0;
			target.style.scrollMarginBlockEnd = `${end - cover.top + gap}px`;
			target.scrollIntoView({ block: "nearest", inline: "nearest" });
			target.style.scrollMarginBlockEnd = margin;
		};
		const onFocus = (event: FocusEvent) => reveal(event.target);
		const revealActive = () => reveal(doc.activeElement);
		const observer =
			typeof ResizeObserver === "function"
				? new ResizeObserver(() => {
						space.style.setProperty("--ts-ask-bar-size", `${bar.offsetHeight}px`);
						revealActive();
					})
				: undefined;
		observer?.observe(bar);
		doc.addEventListener("focusin", onFocus);
		view?.addEventListener("resize", revealActive);
		return () => {
			observer?.disconnect();
			doc.removeEventListener("focusin", onFocus);
			view?.removeEventListener("resize", revealActive);
		};
	}, [floating]);

	return (
		<>
			{floating && <div ref={spaceRef} className="ts-ask-bar-space" aria-hidden="true" />}
			<div
				{...props}
				ref={setRef}
				data-slot="ask-bar"
				data-floating={floating ? "" : undefined}
				data-disabled={disabled ? "" : undefined}
				className={["ts-ask-bar", className].filter(Boolean).join(" ")}
			>
				<span className="ts-ask-bar__face" aria-hidden="true">
					<Squadmate agent={squadmate} state="idle" size={40} locale={locale} />
				</span>
				<ChatComposer
					locale={locale}
					busy={busy}
					value={value}
					defaultValue={defaultValue}
					onValueChange={onValueChange}
					onSend={onSend}
					placeholder={placeholder ?? fallback}
					textareaProps={{ "aria-label": label ?? fallback, disabled }}
				/>
			</div>
		</>
	);
}
