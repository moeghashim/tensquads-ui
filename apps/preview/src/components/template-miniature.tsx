import { Squadmate } from "@tensquads/ui/squadmates";
import type { Locale } from "../state";
import { formatTemplateNumber, type TemplateName } from "../template-catalog";

export function TemplateMiniature({ id, locale }: { id: TemplateName; locale: Locale }) {
	const ar = locale === "ar";

	switch (id) {
		case "app-shell":
			return (
				<div className="mini-shell" aria-hidden="true">
					<div className="mini-side">
						<div className="mini-brand">
							<i />
							<span />
						</div>
						<div className="mini-nav">
							<span className="is-on" />
							<span />
							<span />
							<span />
						</div>
						<div className="mini-side__foot">
							<i />
							<i />
							<i />
						</div>
					</div>
					<div className="mini-panel">
						<div className="mini-ph">
							<span className="mini-line is-title" />
							<span className="mini-line is-sub" />
						</div>
						<div className="mini-card-block">
							<span className="mini-line is-head" />
							<span className="mini-line is-sub" />
						</div>
						<div className="mini-launcher">
							<Squadmate agent="petra" state="idle" size={14} locale={locale} />
							<span />
						</div>
					</div>
				</div>
			);

		case "super-admin":
			return (
				<div className="mini-dash" aria-hidden="true">
					<div className="mini-dash__stats">
						<div className="mini-stat">
							<b>{ar ? "١٬٢٩٤ $" : "$1,294"}</b>
							<i className="is-pos" />
						</div>
						<div className="mini-stat">
							<b>{formatTemplateNumber(47, locale)}</b>
							<i />
						</div>
						<div className="mini-stat">
							<b>{ar ? "٢٣ من ٢٤" : "23 of 24"}</b>
							<i />
						</div>
					</div>
					<div className="mini-tbl">
						{["is-warn", "is-warn", "is-ok", "is-ok"].map((tone, index) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative rows
							<div className="mini-tbl__row" key={index}>
								<span className="is-strong" />
								<i className={`mini-b ${tone}`} />
								<span className="is-num" />
							</div>
						))}
					</div>
				</div>
			);

		case "competitor-report":
			return (
				<div className="mini-dash" aria-hidden="true">
					<div className="mini-dash__stats">
						<div className="mini-stat">
							<b>{formatTemplateNumber(6, locale)}</b>
							<i />
						</div>
						<div className="mini-stat">
							<b>{formatTemplateNumber(148, locale)}</b>
							<i className="is-pos" />
						</div>
						<div className="mini-stat">
							<b>{ar ? "٣٨٫٥٠ ر.س" : "SAR 38.50"}</b>
							<i />
						</div>
					</div>
					<div className="mini-tbl">
						{["is-ok", "is-ok", "is-warn", "is-ok"].map((tone, index) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed decorative rows
							<div className="mini-tbl__row" key={index}>
								<span className="is-strong" />
								<i className={`mini-b ${tone}`} />
								<span className="is-num" />
							</div>
						))}
					</div>
				</div>
			);

		case "owner-home":
			return (
				<div className="mini-dash" aria-hidden="true">
					<div className="mini-dash__stats">
						<div className="mini-stat">
							<b>{ar ? "١٬٢٨٠" : "$1,280"}</b>
							<i className="is-pos" />
						</div>
						<div className="mini-stat">
							<b>{formatTemplateNumber(146, locale)}</b>
							<i className="is-pos" />
						</div>
						<div className="mini-stat">
							<b>{ar ? "٩٦٪" : "96%"}</b>
							<i />
						</div>
					</div>
					<div className="mini-dash__mid">
						<div className="mini-box mini-form">
							<div className="mini-turn">
								<Squadmate agent="giza" state="waiting" size={18} locale={locale} />
								<span className="mini-line is-head" />
							</div>
							<span className="mini-btn is-solid" />
							<span className="mini-btn is-soft" />
						</div>
						<div className="mini-box mini-form">
							<div className="mini-turn">
								<Squadmate agent="pisa" state="running" size={18} locale={locale} />
								<span className="mini-line is-head" />
							</div>
							<div className="mini-prog">
								<i className="mini-prog__fill" />
							</div>
							<span className="mini-line is-sub" />
						</div>
					</div>
					<div className="mini-box mini-chart">
						<i className="mini-chart__bar is-50" />
						<i className="mini-chart__bar is-64" />
						<i className="mini-chart__bar is-42" />
						<i className="mini-chart__bar is-68" />
						<i className="mini-chart__bar is-94 is-hi" />
					</div>
				</div>
			);

		case "dashboard":
			return (
				<div className="mini-dash" aria-hidden="true">
					<div className="mini-dash__stats">
						<div className="mini-stat">
							<b>{ar ? "٨٬٤٢٠" : "$8,420"}</b>
							<i className="is-pos" />
						</div>
						<div className="mini-stat">
							<b>{formatTemplateNumber(186, locale)}</b>
							<i />
						</div>
						<div className="mini-stat">
							<b>{ar ? "٣١٪" : "31%"}</b>
							<i />
						</div>
					</div>
					<div className="mini-dash__mid">
						<div className="mini-box mini-chart">
							<i className="mini-chart__bar is-42" />
							<i className="mini-chart__bar is-64" />
							<i className="mini-chart__bar is-50" />
							<i className="mini-chart__bar is-84 is-hi" />
							<i className="mini-chart__bar is-68" />
							<i className="mini-chart__bar is-94 is-hi" />
						</div>
						<div className="mini-box mini-hbars">
							<div>
								<span className="mini-hbar is-84" />
							</div>
							<div>
								<span className="mini-hbar is-62" />
							</div>
							<div>
								<span className="mini-hbar is-44" />
							</div>
							<div>
								<span className="mini-hbar is-32" />
							</div>
						</div>
					</div>
					<div className="mini-box mini-strip">
						<span className="mini-line is-head" />
						<span className="mini-dot is-ok" />
					</div>
				</div>
			);

		case "list":
			return (
				<div className="mini-list" aria-hidden="true">
					<div className="mini-list__head">
						<span className="mini-line is-head" />
						<div className="mini-list__tools">
							<span className="mini-input" />
							<span className="mini-pill" />
						</div>
					</div>
					<div className="mini-tbl">
						<div className="mini-tbl__row is-th">
							<span />
							<span />
							<span />
						</div>
						<div className="mini-tbl__row">
							<span className="is-strong" />
							<i className="mini-b is-ok" />
							<span className="is-num" />
						</div>
						<div className="mini-tbl__row">
							<span className="is-strong" />
							<i className="mini-b is-ok" />
							<span className="is-num" />
						</div>
						<div className="mini-tbl__row">
							<span className="is-strong" />
							<i className="mini-b is-warn" />
							<span className="is-num" />
						</div>
						<div className="mini-tbl__row">
							<span className="is-strong" />
							<i className="mini-b is-ok" />
							<span className="is-num" />
						</div>
					</div>
				</div>
			);

		case "list-detail":
			return (
				<div className="mini-ld" aria-hidden="true">
					<div className="mini-tbl mini-ld__tbl">
						<div className="mini-tbl__row is-th">
							<span />
							<span />
						</div>
						<div className="mini-tbl__row is-sel">
							<span className="is-strong" />
							<i className="mini-b is-info" />
						</div>
						<div className="mini-tbl__row">
							<span className="is-strong" />
							<i className="mini-b is-ok" />
						</div>
						<div className="mini-tbl__row">
							<span className="is-strong" />
							<i className="mini-b is-warn" />
						</div>
						<div className="mini-tbl__row">
							<span className="is-strong" />
							<i className="mini-b is-ok" />
						</div>
					</div>
					<div className="mini-ld__pane">
						<div className="mini-ld__head">
							<span className="mini-line is-head" />
							<i className="mini-b is-info" />
						</div>
						<div className="mini-dl">
							<div>
								<span />
								<b />
							</div>
							<div>
								<span />
								<b />
							</div>
							<div>
								<span />
								<b />
							</div>
						</div>
						<div className="mini-ld__actions">
							<span className="mini-btn is-solid" />
							<span className="mini-btn is-soft" />
						</div>
					</div>
				</div>
			);

		case "products":
			return (
				<div className="mini-products" aria-hidden="true">
					<div className="mini-list__head">
						<span className="mini-line is-head" />
						<div className="mini-list__tools">
							<span className="mini-input" />
							<span className="mini-pill" />
							<span className="mini-btn is-solid" />
						</div>
					</div>
					<div className="mini-sheet">
						<div className="mini-sheet__row is-th">
							<span />
							<span />
							<span className="mini-sheet__agent-head">
								<Squadmate agent="alexandria" state="idle" size={12} locale={locale} />
								<i className="mini-pill" />
							</span>
						</div>
						<div className="mini-sheet__row">
							<span className="is-strong" />
							<span className="is-num is-active" />
							<span className="mini-line is-sub" />
						</div>
						<div className="mini-sheet__row">
							<span className="is-strong" />
							<span className="is-num" />
							<i className="mini-b is-info" />
						</div>
						<div className="mini-sheet__row">
							<span className="is-strong" />
							<span className="is-num" />
							<span className="mini-line is-sub" />
						</div>
						<div className="mini-sheet__row is-foot">
							<span />
							<span className="is-num" />
							<span />
						</div>
					</div>
				</div>
			);

		case "settings":
			return (
				<div className="mini-set" aria-hidden="true">
					<div className="mini-box mini-rules">
						<div className="mini-rule">
							<span className="mini-line is-head" />
							<i className="mini-sw is-on" />
						</div>
						<div className="mini-rule">
							<span className="mini-line is-head" />
							<i className="mini-sw is-on" />
						</div>
						<div className="mini-rule">
							<span className="mini-line is-sub" />
							<i className="mini-sw" />
						</div>
					</div>
					<div className="mini-set__bot">
						<div className="mini-box mini-form">
							<span className="mini-input" />
							<span className="mini-btn is-solid" />
						</div>
						<div className="mini-box mini-limits">
							<div>
								<span />
								<b />
							</div>
							<div>
								<span />
								<b />
							</div>
						</div>
					</div>
				</div>
			);

		case "chat":
			return (
				<div className="mini-chat" aria-hidden="true">
					<div className="mini-chat__main">
						<div className="mini-chat__head">
							<Squadmate agent="petra" state="idle" size={16} locale={locale} />
							<span className="mini-line is-head" />
						</div>
						<div className="mini-chat__log">
							<div className="mini-bubble is-user">
								<span />
							</div>
							<div className="mini-turn">
								<Squadmate agent="petra" state="done" size={14} locale={locale} />
								<div className="mini-turn__body">
									<span className="mini-line is-head" />
									<div className="mini-inline-form">
										<span className="mini-input" />
										<span className="mini-btn is-solid" />
									</div>
								</div>
							</div>
						</div>
						<div className="mini-composer">
							<span />
							<i />
						</div>
					</div>
					<div className="mini-chat__side">
						<span className="mini-line is-head" />
						<div className="mini-handoff">
							<Squadmate agent="kyoto" state="done" size={14} locale={locale} />
							<span />
						</div>
						<div className="mini-handoff">
							<Squadmate agent="giza" state="idle" size={14} locale={locale} />
							<span />
						</div>
						<div className="mini-handoff">
							<Squadmate agent="pisa" state="running" size={14} locale={locale} />
							<span />
						</div>
					</div>
				</div>
			);

		case "live-chat":
			return (
				<div className="mini-chat" aria-hidden="true">
					<div className="mini-chat__main">
						<div className="mini-chat__head">
							<span className="mini-line is-head" />
						</div>
						<div className="mini-chat__log">
							<div className="mini-bubble is-user">
								<span />
							</div>
							<div className="mini-turn__body">
								<span className="mini-line is-head" />
								<div className="mini-inline-form">
									<span className="mini-input" />
									<span className="mini-btn is-solid" />
								</div>
							</div>
						</div>
						<div className="mini-composer">
							<span />
							<i />
						</div>
					</div>
				</div>
			);

		case "onboarding":
			return (
				<div className="mini-ob" aria-hidden="true">
					<div className="mini-ob__top">
						<span className="mini-ob__brand" />
						<span className="mini-ob__petra">
							<Squadmate agent="petra" state="running" size={14} locale={locale} />
							<span className="mini-line is-head" />
						</span>
						<span className="mini-pill" />
					</div>
					<div className="mini-ob__track">
						<span className="is-done" />
						<span className="is-active" />
						<span />
						<span />
						<span />
					</div>
					<div className="mini-ob__cols">
						<div className="mini-box mini-ob__map">
							<span className="mini-ob__ring" />
							<i className="mini-ob__pin is-a" />
							<i className="mini-ob__pin is-b" />
							<i className="mini-ob__pin is-you" />
						</div>
						<div className="mini-box mini-ob__chat">
							<div className="mini-turn">
								<Squadmate agent="machu" state="running" size={14} locale={locale} />
								<div className="mini-turn__body">
									<span className="mini-line is-head" />
									<span className="mini-line is-sub" />
								</div>
							</div>
							<div className="mini-ob__chips">
								<span className="mini-btn is-solid" />
								<span className="mini-pill" />
							</div>
						</div>
					</div>
				</div>
			);

		case "team-board":
			return (
				<div className="mini-tb" aria-hidden="true">
					<div className="mini-tb__side">
						<div className="mini-brand">
							<i />
						</div>
						<span className="is-on" />
						<span />
						<span />
					</div>
					<div className="mini-tb__work">
						<div className="mini-tb__header">
							<span className="mini-line is-title" />
							<div className="mini-tb__avatars">
								<i className="mini-av" />
								<i className="mini-av" />
								<i className="mini-av" />
								<span className="mini-b is-ok">{ar ? "٦ متصلون" : "6 online"}</span>
							</div>
						</div>
						<div className="mini-tb__cols">
							<div className="mini-tb__thread">
								<div className="mini-tb__msg">
									<i className="mini-av" />
									<div className="mini-tb__msg-body">
										<span className="mini-line is-head" />
										<span className="mini-line is-sub" />
									</div>
								</div>
								<div className="mini-tb__msg">
									<Squadmate agent="pisa" state="running" size={18} locale={locale} />
									<div className="mini-tb__run">
										<div className="mini-tb__run-top">
											<span className="mini-line is-head" />
											<i className="mini-b is-info">{ar ? "قيد العمل" : "Working"}</i>
										</div>
										<div className="mini-prog">
											<i className="mini-prog__fill" />
										</div>
									</div>
								</div>
								<div className="mini-composer">
									<span />
									<i />
								</div>
							</div>
							<div className="mini-tb__pane">
								<div className="mini-wf">
									<div className="mini-wf__head">
										<span className="mini-line is-head" />
										<span className="mini-wf__playhead" />
									</div>
									<div className="mini-wf__lane">
										<Squadmate agent="pisa" state="running" size={14} locale={locale} />
										<div className="mini-wf__track">
											<i className="mini-wf__bar is-done mini-wf__bar--a" />
											<i className="mini-wf__bar is-run mini-wf__bar--b" />
										</div>
									</div>
									<div className="mini-wf__lane">
										<Squadmate agent="kyoto" state="done" size={14} locale={locale} />
										<div className="mini-wf__track">
											<i className="mini-wf__bar is-done mini-wf__bar--c" />
										</div>
									</div>
									<div className="mini-wf__lane">
										<Squadmate agent="giza" state="idle" size={14} locale={locale} />
										<div className="mini-wf__track">
											<i className="mini-wf__bar is-wait mini-wf__bar--d" />
										</div>
									</div>
								</div>
								<div className="mini-tl">
									<div className="mini-tl__item">
										<i className="is-ok" />
										<span />
									</div>
									<div className="mini-tl__item">
										<i className="is-info" />
										<span />
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			);
	}
}
