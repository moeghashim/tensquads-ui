import {
	Button,
	ChatReply,
	createToaster,
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHandle,
	DrawerTitle,
	DrawerTrigger,
	Squadmate,
	ToastRegion,
} from "@tensquads/ui/react";
import { type CSSProperties, useState } from "react";
import { springs } from "../foundations";
import { labCopy } from "../motion-copy";
import type { Locale } from "../state";

export function PlaybackSpeed({
	locale,
	speed,
	onChange,
}: {
	locale: Locale;
	speed: number;
	onChange: (speed: number) => void;
}) {
	return (
		<fieldset className="motion-recipes__preference" aria-label={labCopy[locale].speed}>
			{labCopy[locale].speed}
			{[1, 0.5, 0.25].map((rate) => (
				<Button
					key={rate}
					size="sm"
					dir="ltr"
					variant={rate === speed ? "solid" : "outline"}
					aria-pressed={rate === speed}
					onClick={() => onChange(rate)}
				>
					{rate}×
				</Button>
			))}
		</fieldset>
	);
}

export function MotionLab({
	locale,
	speed,
	reduced,
	direction,
}: {
	locale: Locale;
	speed: number;
	reduced: boolean;
	direction: "ltr" | "rtl";
}) {
	const copy = labCopy[locale];
	const [selected, select] = useState<(typeof springs)[number]["name"]>("bouncy");
	const [end, setEnd] = useState(false);
	const [expanded, expand] = useState(false);
	const [done, finish] = useState(false);
	const [toaster] = useState(() => createToaster({ duration: Infinity }));
	const timing = Object.fromEntries(
		springs.map(({ duration }) => [`--ts-${duration.name}`, `${Number.parseFloat(duration.value) / speed}ms`]),
	) as CSSProperties;
	const demos = [
		<div key="stream">
			<ChatReply
				locale={locale}
				isStreaming={!expanded}
				reply={expanded ? `${copy.reply}\n\n${copy.detail}` : copy.reply}
			/>
			<Button size="sm" onClick={() => expand(!expanded)}>
				{expanded ? copy.reset : copy.append}
			</Button>
		</div>,
		<div key="toast">
			<Button
				size="sm"
				onClick={() => {
					toaster.dismiss();
					for (const title of copy.notices) toaster.success(title);
				}}
			>
				{copy.stack}
			</Button>
			<ToastRegion
				locale={locale}
				toaster={toaster}
				dir={direction}
				style={timing}
				data-ts-motion-reduced={reduced ? "" : undefined}
			/>
		</div>,
		<Drawer key="drawer" side="bottom">
			<DrawerTrigger render={<Button size="sm" />}>{copy.open}</DrawerTrigger>
			<DrawerBackdrop data-ts-motion-reduced={reduced ? "" : undefined} />
			<DrawerContent dir={direction} style={timing} data-ts-motion-reduced={reduced ? "" : undefined}>
				<DrawerHandle />
				<DrawerTitle>{copy.demos[2][0]}</DrawerTitle>
				<DrawerDescription>{copy.demos[2][1]}</DrawerDescription>
				<div data-slot="drawer-actions">
					<DrawerClose render={<Button />}>{copy.close}</DrawerClose>
				</div>
			</DrawerContent>
		</Drawer>,
		<div key="agent" className="motion-recipes__controls">
			<Squadmate agent="petra" locale={locale} animated state={done ? "done" : "running"} size={80} />
			<Button size="sm" onClick={() => finish(!done)}>
				{done ? copy.restart : copy.finish}
			</Button>
		</div>,
	];
	return (
		<section id="motion-lab" className="motion-lab" style={timing} data-speed={speed}>
			<h2>{copy.title}</h2>
			<p>{copy.hint}</p>
			<div className="motion-lab__curves">
				{springs.map(({ name, points, duration, easing }) => (
					<button type="button" key={name} aria-pressed={name === selected} onClick={() => select(name)}>
						<strong>{copy.names[name]}</strong> <bdi dir="ltr">{duration.value}</bdi>
						<svg viewBox="-2 0 104 40" aria-hidden="true" fill="none" stroke="currentColor">
							<path d="M0 8H100" strokeDasharray="2 3" opacity=".4" />
							<polyline points={points} strokeWidth="1.5" />
						</svg>
						<code dir="ltr">--ts-{easing.name}</code>
						<code dir="ltr">--ts-{duration.name}</code>
					</button>
				))}
			</div>
			<div
				className="motion-lab__race"
				data-end={end}
				style={
					{
						"--lab-duration": `var(--ts-duration-spring-${selected})`,
						"--lab-spring": `var(--ts-spring-${selected})`,
					} as CSSProperties
				}
			>
				<h3>{copy.compare}</h3>
				{[copy.names[selected], copy.bezier].map((name, i) => (
					<div key={i === 0 ? "spring" : "bezier"}>
						{name}
						<div className="motion-lab__lane" data-curve={i === 0 ? selected : "bezier"}>
							<span key={reduced ? String(end) : "travel"} />
						</div>
					</div>
				))}
				<Button size="sm" onClick={() => setEnd(!end)}>
					{end ? copy.reverse : copy.run}
				</Button>
			</div>
			<h2>{copy.engine}</h2>
			<p>{copy.fallback}</p>
			<div className="motion-lab__demos">
				{copy.demos.map(([title, hint], i) => (
					<section key={title}>
						<h3>{title}</h3>
						<p>{hint}</p>
						{demos[i]}
					</section>
				))}
			</div>
		</section>
	);
}
