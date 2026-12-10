# مسارات العمل

يمكن فتح أي مسار لتجربة أداة البناء. الأرقام المعروضة بيانات تجريبية.

- [فرز طلبات الدعم](/nodes/support.md?locale=ar): توجيه طلبات الدعم حسب الموضوع (مسودة)
  - **التشغيل خلال ٧ أيام**: ٠
  - **نسبة اجتياز التقييم**: —
  - **آخر تشغيل**: —
- [مراجعة الطلبات](/nodes/orders.md?locale=ar): مراجعة الطلبات الواردة (منشور)
  - **التشغيل خلال ٧ أيام**: ٢٤
  - **نسبة اجتياز التقييم**: ٩٦٪؜
  - **آخر تشغيل**: أمس
- [تهيئة المتجر](/nodes/onboarding.md?locale=ar): إعداد متجر جديد (مسودة)
  - **التشغيل خلال ٧ أيام**: ٠
  - **نسبة اجتياز التقييم**: —
  - **آخر تشغيل**: —

## المكوّنات المستخدمة

- `WorkflowCard` from `@tensquads/ui/react`

## الشيفرة

Copy both `templates/workflows/` and its sibling data folder `templates/workflow-builder/` (for `demo-workflows.ts` and `copy.ts`) into your app, keeping them as sibling folders.

Import the library stylesheets in order, then import `workflows.css`:

```css
@layer ui-sdk, tensquads;
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
@import "./workflows.css";
```

The gallery wraps `Workflows` in `DocsLayout` with `DocsPageHeader` and `SiblingAreasSidebar`. A host app must supply its own page shell (such as `AppShell` or a docs layout), heading (`h1` and lead text), and optional `getHref` or `onAction` handlers:

```tsx
import { Workflows } from "./Workflows";

export function WorkflowsPage() {
	return <Workflows locale="en" getHref={(id) => `/nodes/${id}`} />;
}
```

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/workflows)

### Workflows.tsx

```tsx
"use client";

import { WorkflowCard, type WorkflowCardAction } from "@tensquads/ui/react";
import type { WorkflowLocale } from "../workflow-builder/copy";
import { type DemoWorkflow, demoWorkflow, type WorkflowId, workflowIds } from "../workflow-builder/demo-workflows";

export interface WorkflowsProps {
	locale?: WorkflowLocale;
	workflows?: readonly DemoWorkflow[];
	getHref?: (id: WorkflowId) => string;
	onAction?: (id: WorkflowId, action: WorkflowCardAction) => void;
}

export function Workflows({ locale = "en", workflows, getHref = (id) => `/nodes/${id}`, onAction }: WorkflowsProps) {
	const list = workflows ?? workflowIds.map((id) => demoWorkflow(id, locale));
	return (
		<div className="workflow-list__grid">
			{list.map(({ id, name, meta, status, stats, document }) => (
				<WorkflowCard
					key={id}
					name={name}
					meta={meta}
					status={status}
					stats={stats}
					graph={document.graph}
					href={getHref(id)}
					onAction={onAction ? (action) => onAction(id, action) : undefined}
					locale={locale}
				/>
			))}
		</div>
	);
}
```

### workflows.css

```css
@layer tensquads {
	.workflow-list {
		padding-block: var(--ts-space-8);
	}
	.workflow-list h1 {
		margin: 0;
		color: var(--ts-text-emphasis);
	}
	.workflow-list p {
		margin-block: var(--ts-space-1) var(--ts-space-6);
		color: var(--ts-text-secondary);
	}
	.workflow-list__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		gap: var(--ts-space-4);
	}
}
```

### README.md

- [README.md](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflows/README.md)

## التخطيط والاستجابة

- `.workflow-list`: `padding-block: var(--ts-space-8)` (`32px`).
- `.workflow-list__grid`: CSS grid with `grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr))` and `gap: var(--ts-space-4)` (`16px`).
- On narrow viewports (`390px`), `min(100%, 20rem)` collapses the grid to a single column with zero horizontal overflow.

## الحركة

`WorkflowCard` transitions its hover elevation (`--ts-shadow-100` to `--ts-shadow-300`) over `--ts-duration-basic` with `--ts-ease-basic`. Under `@media (prefers-reduced-motion: reduce)`, `WorkflowCard` disables the shadow transition.

## What it shows

The Workflows index page body: an auto-fill grid of `WorkflowCard` items for each workflow, linking each card to its builder route (`/nodes/<id>` by default) and displaying its graph thumbnail, `Live` or `Draft` status badge, one-line description, and three metrics (`Runs in 7 days`, `Grader pass rate`, `Last run`).

## Files

- `Workflows.tsx` — client file (`"use client"`). Renders `.workflow-list__grid` of `WorkflowCard` components from the supplied `workflows` array or the default demo workflows.
- `workflows.css` — stylesheet. Page spacing (`.workflow-list`) and the `auto-fill` card grid (`.workflow-list__grid`) inside `@layer tensquads`.
- `README.md` — this documentation file.

## Copy it

Copy both `templates/workflows/` and its sibling data folder `templates/workflow-builder/` (for `demo-workflows.ts` and `copy.ts`) into your app, keeping them as sibling folders.

Import the library stylesheets in order, then import `workflows.css`:

```css
@layer ui-sdk, tensquads;
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
@import "./workflows.css";
```

The gallery wraps `Workflows` in `DocsLayout` with `DocsPageHeader` and `SiblingAreasSidebar`. A host app must supply its own page shell (such as `AppShell` or a docs layout), heading (`h1` and lead text), and optional `getHref` or `onAction` handlers:

```tsx
import { Workflows } from "./Workflows";

export function WorkflowsPage() {
	return <Workflows locale="en" getHref={(id) => `/nodes/${id}`} />;
}
```

## Data

Default demo data comes from `../workflow-builder/demo-workflows.ts` (`workflowIds` and `demoWorkflow(id, locale)`). Each workflow entry provides:

- `id`: `"support" | "orders" | "onboarding"`
- `name`: localized workflow title (`Support triage`, `Order review`, `Store onboarding`)
- `meta`: localized one-line description
- `status`: `"live"` (`Order review`, `Badge` `tone="success"`) or `"draft"` (`Support triage`, `Store onboarding`, `Badge` `tone="default"`)
- `document.graph`: `WorkflowGraph` rendered in the card thumbnail
- `stats`: three `WorkflowCardStat` entries in order — Runs in 7 days (`0`, `24`, `0` / `٠`, `٢٤`, `٠`), Grader pass rate (`—`, `96%`, `—` / `—`, `٩٦٪`, `—`), and Last run (`—`, `Yesterday`, `—` / `—`, `أمس`, `—`), formatted with `Intl.NumberFormat` using `"en-US"` in English and `"ar-EG-u-nu-arab"` in Arabic

Pass a custom `workflows` prop to replace the demo list with live data from your backend.

## Components used

- `WorkflowCard` from `@tensquads/ui/react`

## Layout

- `.workflow-list`: `padding-block: var(--ts-space-8)` (`32px`).
- `.workflow-list__grid`: CSS grid with `grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr))` and `gap: var(--ts-space-4)` (`16px`).
- On narrow viewports (`390px`), `min(100%, 20rem)` collapses the grid to a single column with zero horizontal overflow.

## Motion and reduced motion

`WorkflowCard` transitions its hover elevation (`--ts-shadow-100` to `--ts-shadow-300`) over `--ts-duration-basic` with `--ts-ease-basic`. Under `@media (prefers-reduced-motion: reduce)`, `WorkflowCard` disables the shadow transition.

## Right to left

All spacing uses logical CSS properties (`padding-block`, `margin-block`). In Arabic (`dir="rtl"`), the card grid flows from inline start (right) to inline end (left), `WorkflowCard` mirrors its graph thumbnail horizontally (`scaleX(-1)`), and all numeric metrics use Arabic-Indic digits via `ar-EG-u-nu-arab`.

## Accessibility

Each `WorkflowCard` renders an `<article>` with a primary link covering the card surface and a separate keyboard-accessible actions `Menu` button labeled `"Actions for <name>"` (`"إجراءات «<name>»"`). Graph thumbnails are marked `aria-hidden="true"`. Unpublish and Delete menu actions carry `data-agent-confirm` when enabled via `onAction`.
