"use client";

import { Textarea as UiTextarea } from "@ui-sdk/react/textarea";
import type { ComponentProps, FormEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";
import { useChatDock } from "../internal/useChatDock.js";

export type ChatProps = ComponentProps<"section">;
export function Chat({ className, ...props }: ChatProps) {
	return (
		<section
			{...props}
			tabIndex={props.tabIndex ?? -1}
			ref={useChatDock("panel", props.ref)}
			className={["ts-chat", className].filter(Boolean).join(" ")}
		/>
	);
}

export type ChatHeaderProps = ComponentProps<"header"> & {
	onNewChat?: () => void;
	newChatLabel?: string;
	locale?: Locale;
};
export function ChatHeader({ children, onNewChat, newChatLabel, locale = "en", className, ...props }: ChatHeaderProps) {
	return (
		<header {...props} className={["ts-chat__header", className].filter(Boolean).join(" ")}>
			{children}
			<Button variant="ghost" size="sm" onClick={onNewChat}>
				{newChatLabel ?? (locale === "ar" ? "محادثة جديدة" : "New chat")}
			</Button>
		</header>
	);
}

export type ChatLogProps = ComponentProps<"div"> & { children?: ReactNode };
export function ChatLog({ children, className, ref: hostRef, ...props }: ChatLogProps) {
	const logRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const pinned = useRef(true);
	const lastTop = useRef(0);
	const setRef = useCallback(
		(node: HTMLDivElement | null) => {
			logRef.current = node;
			if (typeof hostRef === "function") return hostRef(node);
			if (hostRef) hostRef.current = node;
		},
		[hostRef],
	);
	useEffect(() => {
		const log = logRef.current;
		const content = contentRef.current;
		if (!log || !content) return;
		const follow = () => {
			if (pinned.current) log.scrollTop = log.scrollHeight;
			// A clamp after shrinking content is not a move of the reader.
			lastTop.current = log.scrollTop;
		};
		const observer = new ResizeObserver(follow);
		observer.observe(content);
		observer.observe(log);
		follow();
		return () => observer.disconnect();
	}, []);
	return (
		<div
			{...props}
			ref={setRef}
			role="log"
			aria-live="polite"
			tabIndex={props.tabIndex ?? 0}
			className={["ts-chat__log", className].filter(Boolean).join(" ")}
			onScroll={(event) => {
				props.onScroll?.(event);
				const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
				// Only a move up unpins: the event of our own follow can arrive after the content grew again.
				if (scrollHeight - scrollTop - clientHeight < 24) pinned.current = true;
				else if (scrollTop < lastTop.current) pinned.current = false;
				lastTop.current = scrollTop;
			}}
		>
			<div ref={contentRef} className="ts-chat__log-content">
				{children}
			</div>
		</div>
	);
}

export type ChatUserMessageProps = ComponentProps<"div">;
export function ChatUserMessage({ className, ...props }: ChatUserMessageProps) {
	return <div {...props} className={["ts-chat__user-message", className].filter(Boolean).join(" ")} />;
}

function resolveAttribution(invokedBy: string | undefined, attributionLabel: string | undefined, locale: Locale) {
	if (attributionLabel !== undefined) return attributionLabel;
	if (!invokedBy) return undefined;
	return locale === "ar" ? `عبر ${invokedBy}` : `via ${invokedBy}`;
}

export type ChatAssistantMessageProps = ComponentProps<"div"> & {
	author?: ReactNode;
	invokedBy?: string;
	attributionLabel?: string;
	avatar?: ReactNode;
	timestamp?: string;
	run?: ReactNode;
	locale?: Locale;
};
/** An agent reply in the thread: content alone by default, or with optional attribution and AgentRun. */
export function ChatAssistantMessage({
	author,
	invokedBy,
	attributionLabel,
	avatar,
	timestamp,
	run,
	locale = "en",
	children,
	className,
	...props
}: ChatAssistantMessageProps) {
	const attribution = resolveAttribution(invokedBy, attributionLabel, locale);
	const hasHeader = author != null || attribution != null || timestamp != null;
	if (!hasHeader && avatar == null && run == null) {
		return (
			<div {...props} className={["ts-chat__assistant", className].filter(Boolean).join(" ")}>
				{children}
			</div>
		);
	}
	return (
		<div
			{...props}
			className={["ts-chat__assistant", avatar != null && "ts-chat__assistant--with-avatar", className]
				.filter(Boolean)
				.join(" ")}
		>
			{avatar != null && <div className="ts-chat__assistant-avatar">{avatar}</div>}
			<div className="ts-chat__assistant-body">
				{hasHeader && (
					<div className="ts-chat__assistant-head">
						{author != null && <strong className="ts-chat__author">{author}</strong>}
						{attribution != null && (
							<span className="ts-chat__attribution" data-slot="message-attribution">
								{attribution}
							</span>
						)}
						{timestamp != null && <time className="ts-chat__time">{timestamp}</time>}
					</div>
				)}
				{children != null && <div className="ts-chat__assistant-text">{children}</div>}
				{run != null && <div className="ts-chat__run">{run}</div>}
			</div>
		</div>
	);
}

export type ChatWorkingProps = ComponentProps<"div"> & { glyph?: ReactNode; label?: string; locale?: Locale };
/** The status line shown while the agent works and before its reply text arrives. */
export function ChatWorking({ glyph, label, locale = "en", className, ...props }: ChatWorkingProps) {
	return (
		<div {...props} role="status" className={["ts-chat__working", className].filter(Boolean).join(" ")}>
			{glyph != null && (
				<span className="ts-chat__working-glyph" aria-hidden="true">
					{glyph}
				</span>
			)}
			<span className="ts-chat__working-label">{label ?? (locale === "ar" ? "جارٍ العمل" : "Working")}</span>
		</div>
	);
}

export type ChatErrorProps = ComponentProps<"div"> & {
	title?: string;
	onRetry?: () => void;
	retryLabel?: string;
	locale?: Locale;
};
/** A failed turn: what went wrong, and a retry when the host offers one. */
export function ChatError({
	title,
	onRetry,
	retryLabel,
	locale = "en",
	children,
	className,
	...props
}: ChatErrorProps) {
	return (
		<div {...props} role="alert" className={["ts-chat__error", className].filter(Boolean).join(" ")}>
			<strong className="ts-chat__error-title">
				{title ?? (locale === "ar" ? "حدث خطأ" : "Something went wrong")}
			</strong>
			{children != null && <div className="ts-chat__error-message">{children}</div>}
			{onRetry && (
				<Button type="button" variant="ghost" size="sm" onClick={onRetry} className="ts-chat__error-retry">
					{retryLabel ?? (locale === "ar" ? "إعادة المحاولة" : "Retry")}
				</Button>
			)}
		</div>
	);
}

export type ChatStepProps = ComponentProps<"article"> & {
	name: string;
	invokedBy?: string;
	attributionLabel?: string;
	locale?: Locale;
	glyph?: ReactNode;
	status?: string;
	statusVariant?: "default" | "danger";
	responseId?: string;
	running?: boolean;
	reply?: ReactNode;
	run?: ReactNode;
	onRetry?: () => void;
	retryLabel?: string;
};
export function ChatStep({
	name,
	invokedBy,
	attributionLabel,
	locale = "en",
	glyph,
	status,
	statusVariant = "default",
	responseId,
	running = false,
	reply,
	run,
	onRetry,
	retryLabel,
	className,
	...props
}: ChatStepProps) {
	const attribution = resolveAttribution(invokedBy, attributionLabel, locale);
	return (
		<article
			{...props}
			className={["ts-chat__step", running && "ts-motion-stream-enter", className].filter(Boolean).join(" ")}
		>
			<div className="ts-chat__step-glyph" aria-hidden="true">
				{running ? <span className="ts-chat__spinner" /> : glyph}
			</div>
			<div className="ts-chat__step-content">
				<div className="ts-chat__step-heading">
					<strong>{name}</strong>
					{attribution != null && (
						<span className="ts-chat__attribution" data-slot="message-attribution">
							{attribution}
						</span>
					)}
					{status && <span className={`ts-chat__status ts-chat__status--${statusVariant}`}>{status}</span>}
					{onRetry && (
						<Button type="button" variant="ghost" size="sm" onClick={onRetry}>
							{retryLabel ?? (locale === "ar" ? "إعادة المحاولة" : "Retry")}
						</Button>
					)}
				</div>
				{responseId && <div className="ts-chat__response-id">{responseId}</div>}
				{reply != null && <div className="ts-chat__reply">{reply}</div>}
				{run != null && <div className="ts-chat__run">{run}</div>}
			</div>
		</article>
	);
}

export type ChatEmptyStateProps = ComponentProps<"div"> & {
	title?: string;
	description?: string;
	glyph?: ReactNode;
	locale?: Locale;
};
export function ChatEmptyState({ title, description, glyph, locale = "en", className, ...props }: ChatEmptyStateProps) {
	return (
		<div {...props} className={["ts-chat__empty", className].filter(Boolean).join(" ")}>
			<div className="ts-chat__empty-glyph" aria-hidden="true">
				{glyph}
			</div>
			<strong>{title ?? (locale === "ar" ? "معاينة الوكيل" : "Preview your agent")}</strong>
			<p>
				{description ??
					(locale === "ar" ? "جرّب مطالبة الوكيل كما لو كنت المستخدم." : "Prompt the agent as if you're the user.")}
			</p>
		</div>
	);
}

export type ChatComposerProps = Omit<ComponentProps<"form">, "onSubmit"> & {
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	onSend: (value: string) => void;
	onStop?: () => void;
	busy?: boolean;
	locale?: Locale;
	attach?: ReactNode;
	placeholder?: string;
	sendLabel?: string;
	stopLabel?: string;
	textareaProps?: Omit<
		ComponentProps<typeof UiTextarea>,
		"value" | "defaultValue" | "onValueChange" | "onSubmit" | "submitShortcut" | "autoResize"
	>;
};
export function ChatComposer({
	value: controlledValue,
	defaultValue = "",
	onValueChange,
	onSend,
	onStop,
	busy = false,
	locale = "en",
	attach,
	placeholder,
	sendLabel,
	stopLabel,
	textareaProps,
	className,
	...props
}: ChatComposerProps) {
	const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
	const value = controlledValue ?? uncontrolledValue;
	const disabled = textareaProps?.disabled;
	const change = (next: string) => {
		if (controlledValue === undefined) setUncontrolledValue(next);
		onValueChange?.(next);
	};
	const send = () => {
		const message = value.trim();
		if (message && !busy && !disabled) {
			onSend(message);
			change("");
		}
	};
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		send();
	};
	return (
		<form {...props} className={["ts-chat__composer", className].filter(Boolean).join(" ")} onSubmit={submit}>
			<UiTextarea
				// One row in the server HTML too, so the box has its final height before it grows.
				rows={1}
				{...textareaProps}
				aria-label={textareaProps?.["aria-label"] ?? (locale === "ar" ? "رسالة" : "Message")}
				className="ts-chat__textarea"
				value={value}
				onValueChange={change}
				autoResize
				submitShortcut="enter"
				onSubmit={send}
				placeholder={placeholder ?? (locale === "ar" ? "اكتب رسالة" : "Ask anything")}
			/>
			<div className="ts-chat__composer-actions">
				<div className="ts-chat__attach">{attach}</div>
				{busy ? (
					<Button
						type="button"
						variant="solid"
						pill
						iconOnly
						aria-label={stopLabel ?? (locale === "ar" ? "إيقاف" : "Stop")}
						disabled={!onStop}
						onClick={(event) => {
							// onStop can turn this button into a submit control before click activation ends.
							event.preventDefault();
							onStop?.();
						}}
						className="ts-chat__send"
					>
						<svg aria-hidden="true" viewBox="0 0 12 12" fill="currentColor">
							<rect x="2" y="2" width="8" height="8" rx="1.5" />
						</svg>
					</Button>
				) : (
					<Button
						type="submit"
						variant="solid"
						pill
						iconOnly
						aria-label={sendLabel ?? (locale === "ar" ? "إرسال" : "Send")}
						disabled={disabled || !value.trim()}
						className="ts-chat__send"
					>
						<svg
							aria-hidden="true"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M12 19V5M5 12l7-7 7 7" />
						</svg>
					</Button>
				)}
			</div>
		</form>
	);
}
