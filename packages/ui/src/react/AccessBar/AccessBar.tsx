"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";

export type AccessBarMode = "view" | "edit";

export type AccessBarProps = {
	store: string;
	owner: string;
	mode: AccessBarMode;
	/** End of the visit: a `Date` or a time in milliseconds. */
	endsAt: Date | number;
	onRequestChanges: () => void;
	onLeave: () => void;
	onExpire?: () => void;
	locale?: Locale;
	/** The workspace. The bar draws the frame around it. */
	children?: ReactNode;
};

const COPY = {
	en: {
		region: "Viewing as owner",
		who: ["Viewing ", " as its owner, "],
		view: "View only",
		edit: "Changes are on",
		ends: "Ends in",
		allow: "Allow changes",
		allowConfirm: "Allows changes to this store under your name",
		leave: "Leave",
		leaveConfirm: "Ends your visit to this store",
		fiveMinutes: "Your visit ends in 5 minutes",
		oneMinute: "Your visit ends in 1 minute",
		viewAnnounced: "View only",
		editAnnounced: "Changes are on",
	},
	ar: {
		region: "الاستعراض كمالك",
		who: ["استعراض ", " كمالك: "],
		view: "عرض فقط",
		edit: "التعديل مفعّل",
		ends: "ينتهي بعد",
		allow: "السماح بالتعديل",
		allowConfirm: "يسمح بالتعديل على هذا المتجر باسمك",
		leave: "خروج",
		leaveConfirm: "ينهي زيارتك لهذا المتجر",
		fiveMinutes: "تنتهي زيارتك بعد ٥ دقائق",
		oneMinute: "تنتهي زيارتك بعد دقيقة واحدة",
		viewAnnounced: "عرض فقط",
		editAnnounced: "التعديل مفعّل",
	},
} as const;

function formatRemaining(seconds: number, locale: Locale) {
	const tag = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const plain = new Intl.NumberFormat(tag, { useGrouping: false });
	const two = new Intl.NumberFormat(tag, { minimumIntegerDigits: 2, useGrouping: false });
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const rest = two.format(seconds % 60);
	return hours > 0 ? `${plain.format(hours)}:${two.format(minutes)}:${rest}` : `${plain.format(minutes)}:${rest}`;
}

export function AccessBar({
	store,
	owner,
	mode,
	endsAt,
	onRequestChanges,
	onLeave,
	onExpire,
	locale = "en",
	children,
}: AccessBarProps) {
	const copy = COPY[locale];
	const end = typeof endsAt === "number" ? endsAt : endsAt.getTime();
	// `null` until mount, so the server render and the first client render agree.
	const [seconds, setSeconds] = useState<number | null>(null);
	const [announcement, setAnnouncement] = useState("");
	const expireRef = useRef(onExpire);
	const expiredEnd = useRef<number | null>(null);
	const previousMode = useRef(mode);
	const whoRef = useRef<HTMLParagraphElement>(null);
	const asked = useRef(false);
	const copyRef = useRef(copy);

	useLayoutEffect(() => {
		expireRef.current = onExpire;
		copyRef.current = copy;
	});

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		let previous: number | null = null;
		// A longer visit must announce its warnings again, so the live region cannot keep the old text.
		setAnnouncement((text) =>
			text === copyRef.current.fiveMinutes || text === copyRef.current.oneMinute ? "" : text,
		);
		const tick = () => {
			const milliseconds = Math.max(0, end - Date.now());
			const next = Math.ceil(milliseconds / 1000);
			setSeconds(next);
			if (previous !== null && next > 0) {
				if (previous > 60 && next <= 60) setAnnouncement(copyRef.current.oneMinute);
				else if (previous > 300 && next <= 300) setAnnouncement(copyRef.current.fiveMinutes);
			}
			previous = next;
			if (next > 0) timer = setTimeout(tick, milliseconds % 1000 || 1000);
			else if (expiredEnd.current !== end) {
				expiredEnd.current = end;
				expireRef.current?.();
			}
		};
		tick();
		return () => clearTimeout(timer);
	}, [end]);

	useLayoutEffect(() => {
		if (previousMode.current === mode) return;
		previousMode.current = mode;
		setAnnouncement(mode === "edit" ? copyRef.current.editAnnounced : copyRef.current.viewAnnounced);
		// "Allow changes" leaves the bar; do not let focus fall to the body.
		const active = document.activeElement;
		if (mode === "edit" && asked.current && (!active || active === document.body)) whoRef.current?.focus();
		asked.current = false;
	}, [mode]);

	return (
		<div className="ts-access-bar" data-slot="access-bar" data-mode={mode} dir={locale === "ar" ? "rtl" : "ltr"}>
			<section className="ts-access-bar__bar" aria-label={copy.region}>
				<p className="ts-access-bar__who" ref={whoRef} tabIndex={-1}>
					<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
						<path d={ICON_PATHS.shield} strokeLinecap="round" strokeLinejoin="round" />
					</svg>
					<span>
						{copy.who[0]}
						<bdi>{store}</bdi>
						{copy.who[1]}
						<bdi>{owner}</bdi>
					</span>
				</p>
				<p className="ts-access-bar__status">
					<strong>{mode === "edit" ? copy.edit : copy.view}</strong>
					<span>
						{copy.ends} <bdi dir="ltr">{seconds === null ? "–:––" : formatRemaining(seconds, locale)}</bdi>
					</span>
				</p>
				{/* For the person only: hidden from page agents, and marked as needing a person. */}
				<div className="ts-access-bar__actions" data-agent-hidden="">
					{mode === "view" && (
						<Button
							variant="outline"
							size="sm"
							pill
							data-agent-confirm={copy.allowConfirm}
							onClick={() => {
								asked.current = true;
								onRequestChanges();
							}}
						>
							{copy.allow}
						</Button>
					)}
					<Button variant="outline" size="sm" pill data-agent-confirm={copy.leaveConfirm} onClick={onLeave}>
						{copy.leave}
					</Button>
				</div>
			</section>
			<p className="ts-visually-hidden" role="status">
				{announcement}
			</p>
			<div className="ts-access-bar__workspace">{children}</div>
		</div>
	);
}
