# الإعدادات

اعرض القواعد الحالية ونموذج إضافة قاعدة وحدود مساحة العمل.

## متى تستخدمه

الحالات التي صُمّم لها قالب الإعدادات، ومتى يناسب قالب آخر.

### استخدمه عندما

- لإدارة قواعد مساحة العمل وحدود الموافقة وسياسات الأتمتة القابلة للتفعيل.
- للجمع بين قائمة مفاتيح تشغيل ونموذج إضافة وملخص للحدود التشغيلية.

### متى لا تستخدمه

- لتصفح جداول كبيرة قابلة للبحث، استخدم القائمة والجدول بدلًا منها.

## المكوّنات المستخدمة

- `PageHeader` — Rules title and workspace policy description.
- `Card` — groups existing rules, the New rule form and workspace limits.
- `Switch` — enables or pauses each rule in place.
- `Form`, `Field`, `Input` — accessible form and labeled single-line input for the rule title.
- `SegmentedControl` — chooses between Ask me first and Within limit approval modes.
- `Button`, `Badge`, `EmptyState` — Save rule submit button, saved confirmation badge and empty rulebook guidance.

## الشيفرة

Copy `templates/settings/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./settings.css";
```

Omit `../app-shell/app-shell.css` if you mount `Settings` inside your own shell.

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/settings)

### Settings.tsx

```tsx
import {
	Badge,
	Button,
	Card,
	EmptyState,
	Field,
	FieldLabel,
	Form,
	Input,
	PageHeader,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	Switch,
	SwitchThumb,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

type Rule = { id: string; name: string; detail: string; enabled: boolean };

export const settingsCopy = {
	en: {
		title: "Rules",
		subtitle: "Decide what your squad can do and when it should ask you.",
		existing: "Rulebook",
		empty: "No rules yet",
		emptyDetail: "Add your first rule using the form below.",
		rules: [
			{ id: "refund", name: "Refund requests", detail: "Kyoto handles refunds within your limit.", enabled: true },
			{
				id: "tracking",
				name: "Order tracking",
				detail: "Pisa updates tracking when an order ships.",
				enabled: true,
			},
			{ id: "stock", name: "Low stock", detail: "Giza drafts a reorder when stock runs low.", enabled: false },
		],
		create: "New rule",
		createDetail: "Choose how this rule handles approval.",
		name: "Rule name",
		approval: "Approval mode",
		ask: "Ask first",
		under: "Within limit",
		enable: "Enable this rule",
		save: "Save rule",
		saved: "Rule saved",
		limits: "Limits",
		limitsDetail: "Maximum amounts the squad can use without approval.",
		refund: "Refund per order",
		adSpend: "Daily ad spend",
		reorder: "Stock reorder",
	},
	ar: {
		title: "القواعد",
		subtitle: "حدّد ما يمكن لفريقك تنفيذه ومتى يحتاج إلى موافقتك.",
		existing: "سجل القواعد",
		empty: "لا توجد قواعد بعد",
		emptyDetail: "أضف قاعدتك الأولى باستخدام النموذج أدناه.",
		rules: [
			{
				id: "refund",
				name: "طلبات الاسترداد",
				detail: "يتولى كيوتو طلبات الاسترداد ضمن الحد المحدد.",
				enabled: true,
			},
			{ id: "tracking", name: "تتبّع الطلبات", detail: "يحدّث بيزا بيانات التتبع عند شحن الطلب.", enabled: true },
			{ id: "stock", name: "انخفاض المخزون", detail: "يعدّ الجيزة طلب توريد عندما ينخفض المخزون.", enabled: false },
		],
		create: "قاعدة جديدة",
		createDetail: "اختر متى تتطلب هذه القاعدة موافقتك.",
		name: "اسم القاعدة",
		approval: "طريقة الموافقة",
		ask: "طلب الموافقة أولاً",
		under: "ضمن الحد",
		enable: "تفعيل القاعدة",
		save: "حفظ القاعدة",
		saved: "تم حفظ القاعدة",
		limits: "الحدود",
		limitsDetail: "أقصى مبالغ يمكن للفريق استخدامها دون موافقة.",
		refund: "الاسترداد لكل طلب",
		adSpend: "الإنفاق اليومي على الإعلانات",
		reorder: "إعادة طلب المخزون",
	},
};

export type SettingsProps = {
	locale?: Locale;
	copy?: typeof settingsCopy.en;
	rules?: Rule[];
	saved?: boolean;
	onToggleRule?: (id: string, enabled: boolean) => void;
	onSave?: (rule: { name: string; approval: string; enabled: boolean }) => void;
};

export function Settings({
	locale = "en",
	copy = settingsCopy[locale],
	rules = copy.rules,
	saved = false,
	onToggleRule,
	onSave,
}: SettingsProps) {
	const numberLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const money = new Intl.NumberFormat(numberLocale, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
	return (
		<section className="template-settings">
			<PageHeader title={copy.title} subtitle={copy.subtitle} />
			<Card title={copy.existing} count={new Intl.NumberFormat(numberLocale).format(rules.length)}>
				{rules.length ? (
					<ul className="template-settings__rules">
						{rules.map(({ id, name, detail, enabled }) => (
							<li key={id}>
								<div>
									<strong>{name}</strong>
									<p>{detail}</p>
								</div>
								<Switch
									aria-label={name}
									checked={onToggleRule ? enabled : undefined}
									defaultChecked={onToggleRule ? undefined : enabled}
									onCheckedChange={(checked) => onToggleRule?.(id, checked)}
								>
									<SwitchThumb />
								</Switch>
							</li>
						))}
					</ul>
				) : (
					<EmptyState title={copy.empty} description={copy.emptyDetail} />
				)}
			</Card>
			<div className="template-settings__grid">
				<Card title={copy.create} subtitle={copy.createDetail}>
					<Form
						aria-label={copy.create}
						onSubmit={(event) => {
							const form = event.currentTarget;
							const data = new FormData(form);
							const name = String(data.get("name") ?? "").trim();
							if (!name || !onSave) return;
							onSave({ name, approval: String(data.get("approval") ?? "ask"), enabled: data.has("enabled") });
							form.reset();
						}}
					>
						<Field name="name">
							<FieldLabel>{copy.name}</FieldLabel>
							<Input required />
						</Field>
						<div className="template-settings__field">
							<span>{copy.approval}</span>
							<SegmentedControl name="approval" aria-label={copy.approval} defaultValue="ask">
								<SegmentedControlIndicator />
								<SegmentedControlItem value="ask">{copy.ask}</SegmentedControlItem>
								<SegmentedControlItem value="under">{copy.under}</SegmentedControlItem>
							</SegmentedControl>
						</div>
						<div className="template-settings__field template-settings__switch">
							<span>{copy.enable}</span>
							<Switch name="enabled" aria-label={copy.enable} defaultChecked>
								<SwitchThumb />
							</Switch>
						</div>
						<div className="template-settings__save">
							<Button type="submit" disabled={!onSave}>
								{copy.save}
							</Button>
							<div role="status">{saved && <Badge tone="success">{copy.saved}</Badge>}</div>
						</div>
					</Form>
				</Card>
				<Card title={copy.limits} subtitle={copy.limitsDetail}>
					<dl className="template-settings__limits">
						{[
							[copy.refund, 50],
							[copy.adSpend, 200],
							[copy.reorder, 500],
						].map(([label, amount]) => (
							<div key={label}>
								<dt>{label}</dt>
								<dd>{money.format(Number(amount))}</dd>
							</div>
						))}
					</dl>
				</Card>
			</div>
		</section>
	);
}
```

### settings.css

```css
.template-settings,
.template-settings__grid {
	display: grid;
	min-inline-size: 0;
	gap: var(--ts-space-4);
}

.template-settings > .ts-page-header {
	margin-block-end: var(--ts-space-2);
}

.template-settings__grid {
	grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
	align-items: start;
}

.template-settings__rules,
.template-settings__limits {
	display: grid;
	padding: 0;
	margin: 0;
	list-style: none;
}

.template-settings__rules li,
.template-settings__limits > div,
.template-settings__switch,
.template-settings__save {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
}

.template-settings__rules li,
.template-settings__limits > div {
	padding-block: var(--ts-space-3);
}

.template-settings__rules li + li,
.template-settings__limits > div + div {
	border-block-start: thin solid var(--ts-border-subtle);
}

.template-settings__rules p,
.template-settings__limits dt {
	margin: 0;
	color: var(--ts-text-secondary);
}

.template-settings__limits dd {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-variant-numeric: tabular-nums;
}

.template-settings__field {
	display: grid;
	justify-items: start;
	gap: var(--ts-space-2);
	font-size: var(--ts-field-label-font-size);
	font-weight: var(--ts-field-label-font-weight);
}

.template-settings__field.template-settings__switch {
	display: flex;
}

.template-settings__save {
	flex-wrap: wrap;
	border-block-start: thin solid var(--ts-border-subtle);
	padding-block-start: var(--ts-space-4);
}

@media (max-width: 60rem) {
	.template-settings__grid {
		grid-template-columns: minmax(0, 1fr);
	}
}
```

## التخطيط والاستجابة

- Desktop (`> 60rem` / `960px`): full-width rulebook `Card` above a two-column grid (`minmax(0, 3fr) minmax(0, 2fr)`) pairing the New rule form beside operating limits.
- Mobile (`<= 60rem` / `960px`): stacks into a single column (`minmax(0, 1fr)`) with full-width controls and zero horizontal overflow.

## الحركة

`SegmentedControl` uses a sliding indicator (`--ts-duration-basic`), and `Switch` thumbs and the Save rule button use the press recipe (`--ts-duration-press`, 100 ms). Under `prefers-reduced-motion: reduce`, the indicator snaps directly and switches cross-fade.

## What it shows

A workspace policy screen with a rulebook `Card` of toggleable `Switch` rows, an accessible `Form` for adding a new rule (with `Field`, `Input` and approval-mode `SegmentedControl`) and a read-only operating limits `Card`. Follows [Rules](https://github.com/moeghashim/tensquads-ui/blob/main/design/screens/Rules.dc.html) and the [settings layout](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#44-settings-and-forms).

## Files

- `Settings.tsx` — Renders `Settings`, `settingsCopy` defaults and `SettingsProps`; client file.
- `settings.css` — Two-column form and limits grid (`3fr` / `2fr`), rule row spacing and responsive stacking; stylesheet, not a client file.

## Copy it

Copy `templates/settings/` into your app. For a complete workspace page inside `AppShell`, also copy `templates/app-shell/` as a sibling folder. Import the CSS files after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./settings.css";
```

Omit `../app-shell/app-shell.css` if you mount `Settings` inside your own shell.

## Data

Sample rules, localized labels and operating limits live in `templates/settings/Settings.tsx` (`settingsCopy`). Pass `SettingsProps` to wire persistence:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: localized headings, form labels and operating limit items.
- `rules`: list of `{ id, name, detail, enabled }` rules; pass `[]` to show the `EmptyState`.
- `saved`: boolean showing the saved confirmation `Badge`.
- `onToggleRule(id, enabled)`: callback when a rule `Switch` changes.
- `onSave({ name, approval, enabled })`: callback when the New rule form submits.

## Components used

- `PageHeader` — Rules title and workspace policy description.
- `Card` — groups existing rules, the New rule form and workspace limits.
- `Switch` — enables or pauses each rule in place.
- `Form`, `Field`, `Input` — accessible form and labeled single-line input for the rule title.
- `SegmentedControl` — chooses between Ask me first and Within limit approval modes.
- `Button`, `Badge`, `EmptyState` — Save rule submit button, saved confirmation badge and empty rulebook guidance.

## Layout

- Desktop (`> 60rem` / `960px`): full-width rulebook `Card` above a two-column grid (`minmax(0, 3fr) minmax(0, 2fr)`) pairing the New rule form beside operating limits.
- Mobile (`<= 60rem` / `960px`): stacks into a single column (`minmax(0, 1fr)`) with full-width controls and zero horizontal overflow.

## Motion and reduced motion

`SegmentedControl` uses a sliding indicator (`--ts-duration-basic`), and `Switch` thumbs and the Save rule button use the press recipe (`--ts-duration-press`, 100 ms). Under `prefers-reduced-motion: reduce`, the indicator snaps directly and switches cross-fade.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. Rule rows, switches, segmented controls, form fields and labels mirror automatically through logical CSS properties.

## Accessibility

- Every `Switch` is labelled by its rule name; the rule input uses `Field` and `FieldLabel`; `SegmentedControl` carries a group label.
- Submitting the form announces the saved state cleanly via the visible `Badge`.
- Keyboard users move across switches, form inputs, segmented options (arrow keys) and the submit button with Tab, Space and Enter.
