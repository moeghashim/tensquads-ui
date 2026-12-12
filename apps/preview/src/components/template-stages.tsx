import { Link } from "@tanstack/react-router";
import {
	Button,
	CopyButton,
	Popover,
	PopoverContent,
	PopoverTitle,
	PopoverTrigger,
	Squadmate,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { ONBOARDING_STAGES } from "../../../../templates/onboarding/data/onboarding-data";
import type { Locale } from "../state";
import { taskIndex } from "../task-index";
import type { TemplateName } from "../template-catalog";
import { readStageGuide } from "../template-readme";

export function templateStages(name: TemplateName, locale: Locale) {
	return taskIndex.flatMap((task) => {
		if (task.kind !== "stage" || task.name !== name) return [];
		const meta = ONBOARDING_STAGES.find((item) => item.id === task.stage);
		const boardLabel =
			task.stage === "thread"
				? locale === "ar"
					? "النقاش"
					: "Thread"
				: locale === "ar"
					? "العمل الجاري"
					: "Live work";
		const label = meta?.[locale].label ?? boardLabel;
		const title = meta
			? `${squadmateCharacterName(meta.agent, locale)} · ${label}`
			: locale === "ar"
				? `لوحة الفريق · ${label}`
				: `Team board · ${label}`;
		return [{ id: task.stage, meta, label, title }];
	});
}

export function TemplateTools({ label, title, children }: { label: ReactNode; title: string; children: ReactNode }) {
	return (
		<Popover>
			<PopoverTrigger render={<Button variant="soft" size="sm" />} aria-label={title}>
				{label}
			</PopoverTrigger>
			<PopoverContent align="end" className="tpl-tools">
				<PopoverTitle render={<strong />}>{title}</PopoverTitle>
				{children}
			</PopoverContent>
		</Popover>
	);
}

type Stage = ReturnType<typeof templateStages>[number];

export function StageHeading({
	current,
	locale,
	active,
	focusOnMount,
}: {
	current: Stage;
	locale: Locale;
	active: boolean;
	focusOnMount: boolean;
}) {
	const heading = useRef<HTMLHeadingElement>(null);
	const [announced, setAnnounced] = useState(false);
	const previous = useRef<string | undefined>(undefined);
	useEffect(() => {
		const target = `${current.id}/${focusOnMount}`;
		if (!active || previous.current === target) return;
		if (focusOnMount || previous.current) {
			heading.current?.focus({ preventScroll: true });
			if (heading.current?.closest(".stage-box") && window.matchMedia("(max-width: 40rem)").matches)
				heading.current?.closest(".stage-box")?.scrollIntoView({ block: "start" });
			else heading.current?.scrollIntoView({ block: "nearest" });
			setAnnounced(true);
		}
		previous.current = target;
	}, [current.id, active, focusOnMount]);
	return (
		<>
			<h2 tabIndex={-1} ref={heading}>
				{current.title}
			</h2>
			<span role="status" className="tpl-announcement">
				{active &&
					announced &&
					(locale === "ar" ? `المرحلة الحالية: ${current.label}` : `Current stage: ${current.label}`)}
			</span>
		</>
	);
}

export function TemplateStages({
	name,
	locale,
	search,
	stages,
	current,
	linked,
	active,
	onReselect,
	readme,
}: {
	name: TemplateName;
	locale: Locale;
	search: Record<string, unknown>;
	stages: Stage[];
	current: Stage;
	linked: boolean;
	active: boolean;
	onReselect: () => void;
	readme: string;
}) {
	const ar = locale === "ar";
	const guide = readStageGuide(readme, current.id);
	return (
		<>
			<nav className="tpl-picker" aria-label={ar ? "مراحل القالب" : "Template stages"}>
				{stages.map(({ id, meta, label }) => (
					<Link
						key={id}
						to="/templates/$name"
						params={{ name }}
						search={{ ...search, stage: id } as never}
						resetScroll={false}
						onClick={(event) => {
							if (linked && id === current.id && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
								onReselect();
						}}
						aria-current={id === current.id ? "step" : undefined}
					>
						{meta && (
							<span aria-hidden="true">
								<Squadmate
									agent={meta.agent}
									locale={locale}
									size={24}
									state={id === current.id ? "running" : "idle"}
								/>
							</span>
						)}
						{label}
					</Link>
				))}
			</nav>
			<div className="tpl-stage-info">
				<StageHeading current={current} locale={locale} active={active} focusOnMount={linked} />
				<StageCopy key={current.id} guide={guide} locale={locale} />
			</div>
		</>
	);
}

function StageCopy({ guide, locale }: { guide: ReturnType<typeof readStageGuide>; locale: Locale }) {
	const ar = locale === "ar";
	const [manual, setManual] = useState(false);
	const field = useRef<HTMLTextAreaElement>(null);
	const selectGuide = useCallback(() => {
		field.current?.focus();
		field.current?.select();
	}, []);
	useEffect(() => {
		if (manual) selectGuide();
	}, [manual, selectGuide]);
	return (
		<>
			<code dir="ltr">{guide.file.split("/").at(-1)}</code>
			<CopyButton
				value={guide.text}
				locale={locale}
				labels={{ copy: ar ? "نسخ دليل المرحلة" : "Copy stage guide" }}
				variant="outline"
				size="sm"
				onCopy={() => setManual(false)}
				onCopyError={() => {
					setManual(true);
					selectGuide();
				}}
			/>
			{manual && (
				<label className="tpl-manual">
					{ar ? "تم تحديد الدليل للنسخ يدويًا" : "Guide selected for manual copying"}
					<textarea ref={field} dir="ltr" lang="en" readOnly rows={5} value={guide.text} />
				</label>
			)}
		</>
	);
}
