// Navigation comp (v0.6-sdk-wraps 001 / 005): Tabs, Accordion, Pagination, Tree, Breadcrumbs.
// Run: node apps/preview/.impeccable/mocks/sdk-wraps/navigation.mjs
import { bdi, fmt, icons, mateName, motionNote, writeBatch } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-sdk-wraps · Batch 4 (task 005)",
		title: "Navigation",
		lead: "Tabs, Accordion, Pagination, Tree and Breadcrumbs. Logical indentation and mirrored directional icons so Arabic RTL reads cleanly from right to left.",
		states: {
			underline: "Underline · active & focus",
			pill: "Pill / soft · disabled tab",
			default: "Collapsed · focus · expanded · disabled",
			pagDefault: "Middle page · focus",
			pagStart: "First page (prev disabled)",
			treeDefault: "Expanded · selected · focus · disabled",
			bcDefault: "Standard · focus · truncated",
		},
		tabs: {
			title: "Tabs",
			meta: "Underline and pill variants with sliding active indicator",
			items: ["Overview", "Fulfillment", "Returns", "Audit log"],
			motion: "Active indicator slides along the inline axis with <code>--ts-duration-basic</code> <code>--ts-ease-move</code> (D36 sliding indicator).",
		},
		accordion: {
			title: "Accordion",
			meta: "Expandable rows with hairline borders and rotating chevron",
			items: [
				{ q: "Same-day Riyadh delivery rules", a: "Orders placed before 17:00 ship the same day with Pisa assigning the nearest hub courier." },
				{ q: "Refund approval threshold", a: "Refunds above SAR 500 pause for Moe’s confirmation before Zurich releases the payout." },
				{ q: "VAT invoice generation", a: "PDF invoices are attached automatically once payment is captured." },
				{ q: "International customs (disabled)", a: "" },
			],
			motion: "Content expands with opacity and block-size over <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>; chevron rotates 180deg.",
		},
		pagination: {
			title: "Pagination",
			meta: "Previous/next arrows mirror in RTL; sliding active pill",
			summary: "Showing 25–36 of 128 orders",
			motion: "Active page pill slides with <code>--ts-duration-basic</code> <code>--ts-ease-move</code>; button press scales <code>0.97</code> (<code>--ts-duration-press</code>).",
		},
		tree: {
			title: "Tree",
			meta: "Indents on inline-start; chevrons mirror in RTL",
			root: "Northstar catalog",
			home: "Home textiles",
			homeKids: ["Linen throws", "Cushion covers"],
			tableware: "Tableware",
			tableKids: ["Stoneware mugs", "Olive wood boards"],
			archived: "Archived seasonal (disabled)",
			motion: "Branch expand/collapse uses <code>--ts-duration-basic</code> <code>--ts-ease-enter</code>; chevron rotates 90deg along inline direction.",
		},
		breadcrumbs: {
			title: "Breadcrumbs",
			meta: "Current page uses aria-current='page'; separators mirror in RTL",
			trail: ["Store workspace", "Orders", "#1044"],
			trunc: ["Store workspace", "…", "Riyadh Hub", "Zone A"],
			motion: "Link hover color transitions over <code>--ts-duration-basic</code> <code>--ts-ease-basic</code>.",
		},
		demo: {
			title: "In context: Store catalog & shipping policies",
			meta: "Northstar Goods · Operations",
			heading: "Catalog & fulfillment",
			sub: "Browse product groups, inspect shipping rules and page through active SKUs.",
			skuCount: "24 SKUs in Tableware",
		},
	},
	ar: {
		eyebrow: "v0.6-sdk-wraps · الدفعة ٤ (المهمة ٠٠٥)",
		title: "التنقّل",
		lead: "Tabs وAccordion وPagination وTree وBreadcrumbs. إزاحة منطقية وأيقونات اتجاه معكوسة لتُقرأ العربية بسلاسة من اليمين إلى اليسار.",
		states: {
			underline: "خط سفلي · نشط وتركيز",
			pill: "كبسولة · تبويب معطّل",
			default: "مطوي · تركيز · مفتوح · معطّل",
			pagDefault: "صفحة وسطى · تركيز",
			pagStart: "الصفحة الأولى (السابق معطّل)",
			treeDefault: "مفتوح · محدد · تركيز · معطّل",
			bcDefault: "قياسي · تركيز · مختصر",
		},
		tabs: {
			title: "التبويبات (Tabs)",
			meta: "نمط الخط السفلي والكبسولة مع مؤشر منزلق",
			items: ["نظرة عامة", "التنفيذ", "المرتجعات", "سجل التدقيق"],
			motion: "ينزلق المؤشر النشط على المحور الأفقي بـ <code>--ts-duration-basic</code> <code>--ts-ease-move</code> (وصفة المؤشر المنزلق D36).",
		},
		accordion: {
			title: "القائمة المطوية (Accordion)",
			meta: "صفوف قابلة للتوسيع بحدود دقيقة وسهم يدور",
			items: [
				{ q: "قواعد التوصيل في اليوم نفسه بالرياض", a: "الطلبات قبل الساعة ١٧:٠٠ تُشحن في اليوم نفسه ويسندها بيزا لأقرب مندوب." },
				{ q: "حد الموافقة على الاسترداد", a: "عمليات الاسترداد فوق ٥٠٠ ر.س. تنتظر تأكيد Moe قبل أن يعتمدها زيورخ." },
				{ q: "إصدار فواتير الضريبة", a: "تُرفق فاتورة PDF تلقائيًا فور تحصيل الدفع." },
				{ q: "الجمارك الدولية (معطّل)", a: "" },
			],
			motion: "يتوسع المحتوى بتلاشي وارتفاع بـ <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>؛ ويدور السهم ١٨٠ درجة.",
		},
		pagination: {
			title: "ترقيم الصفحات (Pagination)",
			meta: "أسهم السابق والتالي تنعكس في العربية؛ مؤشر منزلق للصفحة النشطة",
			summary: "يعرض ٢٥–٣٦ من ١٢٨ طلبًا",
			motion: "ينزلق مؤشر الصفحة النشطة بـ <code>--ts-duration-basic</code> <code>--ts-ease-move</code>؛ وضغط الزر <code>0.97</code> ‏(<code>--ts-duration-press</code>).",
		},
		tree: {
			title: "الشجرة (Tree)",
			meta: "إزاحة من بداية السطر؛ وتنعكس الأسهم في العربية",
			root: "كتالوج النجم",
			home: "منسوجات المنزل",
			homeKids: ["أغطية الكتان", "أغطية الوسائد"],
			tableware: "أدوات المائدة",
			tableKids: ["الأكواب الفخارية", "ألواح خشب الزيتون"],
			archived: "موسمي مؤرشف (معطّل)",
			motion: "فتح وإغلاق الفروع بـ <code>--ts-duration-basic</code> <code>--ts-ease-enter</code>؛ ويدور السهم ٩٠ درجة وفق اتجاه اللغة.",
		},
		breadcrumbs: {
			title: "مسار التنقّل (Breadcrumbs)",
			meta: "الصفحة الحالية تحمل aria-current='page'؛ وتنعكس الفواصل في العربية",
			trail: ["مساحة المتجر", "الطلبات", "#1044"],
			trunc: ["مساحة المتجر", "…", "مركز الرياض", "المنطقة أ"],
			motion: "يتحول لون الرابط عند التمرير بـ <code>--ts-duration-basic</code> <code>--ts-ease-basic</code>.",
		},
		demo: {
			title: "في سياق حقيقي: كتالوج المتجر وسياسات الشحن",
			meta: "متجر النجم · العمليات",
			heading: "الكتالوج والتنفيذ",
			sub: "تصفّح مجموعات المنتجات، راجع قواعد الشحن، وتنقّل بين المنتجات النشطة.",
			skuCount: "٢٤ منتجًا في أدوات المائدة",
		},
	},
};

const css = `
/* Tabs */
.nv-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-1);border-block-end:1px solid var(--ts-border-subtle)}
.nv-tab{position:relative;display:inline-flex;align-items:center;block-size:var(--ts-control-lg);padding-inline:var(--ts-space-3);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);font-weight:500;white-space:nowrap;border-radius:var(--ts-radius-md) var(--ts-radius-md) 0 0}
.nv-tab.is-active{color:var(--ts-text-emphasis)}
.nv-tab.is-active::after{content:"";position:absolute;inset-block-end:-1px;inset-inline:var(--ts-space-2);block-size:2px;border-radius:var(--ts-radius-full);background:var(--ts-primary-solid)}
.nv-tab.is-disabled{color:var(--ts-text-disabled);cursor:not-allowed}
.nv-tabs--pill{border-block-end:0;padding:var(--ts-space-0-5);border-radius:var(--ts-radius-full);background:var(--ts-segmented-track);display:inline-flex;max-inline-size:100%}
.nv-tabs--pill .nv-tab{block-size:var(--ts-control-sm);border-radius:var(--ts-radius-full)}
.nv-tabs--pill .nv-tab.is-active{background:var(--ts-segmented-thumb);box-shadow:var(--ts-shadow-100)}
.nv-tabs--pill .nv-tab.is-active::after{display:none}

/* Accordion */
.nv-acc{border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface)}
.nv-acc__item+.nv-acc__item{border-block-start:1px solid var(--ts-border-subtle)}
.nv-acc__trig{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-3);inline-size:100%;padding:var(--ts-space-3) var(--ts-space-4);border-radius:var(--ts-radius-lg);color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500;text-align:start}
.nv-acc__trig.is-disabled{color:var(--ts-text-disabled)}
.nv-acc__chev{display:inline-grid;place-items:center;inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);color:var(--ts-text-secondary);flex:none}
.nv-acc__chev svg{inline-size:100%;block-size:100%}
.nv-acc__item.is-open .nv-acc__chev{transform:rotate(180deg)}
.nv-acc__panel{padding:0 var(--ts-space-4) var(--ts-space-4);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}

/* Pagination */
.nv-pag{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-1)}
.nv-pag__btn{display:inline-grid;place-items:center;min-inline-size:var(--ts-control-sm);block-size:var(--ts-control-sm);padding-inline:var(--ts-space-2);border-radius:var(--ts-radius-md);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);font-variant-numeric:tabular-nums}
.nv-pag__btn svg{inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm)}
.nv-pag__btn.is-current{background:var(--ts-primary-solid);color:var(--ts-text-inverse);font-weight:600}
.nv-pag__btn.is-hover{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.nv-pag__btn.is-disabled{color:var(--ts-text-disabled);cursor:not-allowed}
.nv-pag__dots{display:inline-grid;place-items:center;inline-size:var(--ts-control-sm);color:var(--ts-text-tertiary)}

/* Tree */
.nv-tree{display:grid;gap:var(--ts-space-0-5);margin:0;padding:0;list-style:none}
.nv-tree__row{display:flex;align-items:center;gap:var(--ts-space-1-5);min-block-size:var(--ts-control-sm);padding-inline:var(--ts-space-2);border-radius:var(--ts-radius-md);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}
.nv-tree__row.is-l1{padding-inline-start:var(--ts-space-6)}
.nv-tree__row.is-l2{padding-inline-start:var(--ts-space-10)}
.nv-tree__row.is-selected{background:var(--ts-alpha-08);color:var(--ts-text-emphasis);font-weight:500}
.nv-tree__row.is-disabled{color:var(--ts-text-disabled)}
.nv-tree__chev{display:inline-grid;place-items:center;inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);color:var(--ts-text-tertiary);flex:none}
.nv-tree__chev svg{inline-size:100%;block-size:100%}
.nv-tree__ico{display:inline-grid;place-items:center;inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);color:var(--ts-text-secondary);flex:none}
.nv-tree__ico svg{inline-size:100%;block-size:100%}

/* Breadcrumbs */
.nv-bc{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-1-5);margin:0;padding:0;list-style:none;font-size:var(--ts-text-sm-font-size)}
.nv-bc__link{color:var(--ts-text-secondary);padding:var(--ts-space-0-5) var(--ts-space-1);border-radius:var(--ts-radius-xs)}
.nv-bc__sep{display:inline-grid;place-items:center;inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);color:var(--ts-text-tertiary)}
.nv-bc__sep svg{inline-size:100%;block-size:100%}
.nv-bc__cur{color:var(--ts-text-emphasis);font-weight:500}
`;

function body(l) {
	const c = copy[l];
	const n = (x) => fmt.num(x, l);
	const sep = `<span class="nv-bc__sep flip-rtl" aria-hidden="true">${icons.next}</span>`;

	return `<main class="board">
<p class="board__eyebrow">${c.eyebrow}</p>
<h1 class="board__title">${c.title}</h1>
<p class="board__lead">${c.lead}</p>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.tabs.title}</h2><p class="section__meta">${c.tabs.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    <div class="cell"><p class="cell__label">${c.states.underline}</p>
      <div class="nv-tabs" role="tablist">
        <span class="nv-tab is-active" role="tab" aria-selected="true">${c.tabs.items[0]}</span>
        <span class="nv-tab is-focus-ring" role="tab">${c.tabs.items[1]}</span>
        <span class="nv-tab" role="tab">${c.tabs.items[2]}</span>
        <span class="nv-tab is-disabled" role="tab" aria-disabled="true">${c.tabs.items[3]}</span>
      </div>
    </div>
    <div class="cell"><p class="cell__label">${c.states.pill}</p>
      <div class="nv-tabs nv-tabs--pill" role="tablist">
        <span class="nv-tab is-active" role="tab" aria-selected="true">${c.tabs.items[0]}</span>
        <span class="nv-tab" role="tab">${c.tabs.items[1]}</span>
        <span class="nv-tab is-disabled" role="tab" aria-disabled="true">${c.tabs.items[3]}</span>
      </div>
    </div>
  </div>
  ${motionNote(l, copy.en.tabs.motion, copy.ar.tabs.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.accordion.title}</h2><p class="section__meta">${c.accordion.meta}</p></div>
  <div class="wide">
    <p class="cell__label">${c.states.default}</p>
    <div class="nv-acc">
      <div class="nv-acc__item is-open"><div class="nv-acc__trig"><span>${c.accordion.items[0].q}</span><span class="nv-acc__chev">${icons.chevron}</span></div><div class="nv-acc__panel">${c.accordion.items[0].a}</div></div>
      <div class="nv-acc__item"><div class="nv-acc__trig is-focus-ring"><span>${c.accordion.items[1].q}</span><span class="nv-acc__chev">${icons.chevron}</span></div></div>
      <div class="nv-acc__item"><div class="nv-acc__trig"><span>${c.accordion.items[2].q}</span><span class="nv-acc__chev">${icons.chevron}</span></div></div>
      <div class="nv-acc__item"><div class="nv-acc__trig is-disabled"><span>${c.accordion.items[3].q}</span><span class="nv-acc__chev">${icons.chevron}</span></div></div>
    </div>
  </div>
  ${motionNote(l, copy.en.accordion.motion, copy.ar.accordion.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.pagination.title}</h2><p class="section__meta">${c.pagination.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    <div class="cell"><p class="cell__label">${c.states.pagDefault}</p>
      <nav class="nv-pag" aria-label="Pagination">
        <span class="nv-pag__btn flip-rtl">${icons.prev}</span>
        <span class="nv-pag__btn">${n(1)}</span>
        <span class="nv-pag__btn">${n(2)}</span>
        <span class="nv-pag__btn is-current" aria-current="page">${n(3)}</span>
        <span class="nv-pag__btn is-focus-ring is-hover">${n(4)}</span>
        <span class="nv-pag__dots">…</span>
        <span class="nv-pag__btn">${n(12)}</span>
        <span class="nv-pag__btn flip-rtl">${icons.next}</span>
      </nav>
      <p class="help-msg">${c.pagination.summary}</p>
    </div>
    <div class="cell"><p class="cell__label">${c.states.pagStart}</p>
      <nav class="nv-pag" aria-label="Pagination start">
        <span class="nv-pag__btn is-disabled flip-rtl">${icons.prev}</span>
        <span class="nv-pag__btn is-current" aria-current="page">${n(1)}</span>
        <span class="nv-pag__btn">${n(2)}</span>
        <span class="nv-pag__btn">${n(3)}</span>
        <span class="nv-pag__dots">…</span>
        <span class="nv-pag__btn">${n(12)}</span>
        <span class="nv-pag__btn flip-rtl">${icons.next}</span>
      </nav>
    </div>
  </div>
  ${motionNote(l, copy.en.pagination.motion, copy.ar.pagination.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.tree.title}</h2><p class="section__meta">${c.tree.meta}</p></div>
  <div class="wide">
    <p class="cell__label">${c.states.treeDefault}</p>
    <ul class="nv-tree" role="tree">
      <li class="nv-tree__row"><span class="nv-tree__chev">${icons.chevron}</span><span class="nv-tree__ico">${icons.folderOpen}</span><span>${c.tree.root}</span></li>
      <li class="nv-tree__row is-l1"><span class="nv-tree__chev flip-rtl">${icons.next}</span><span class="nv-tree__ico">${icons.folder}</span><span>${c.tree.home}</span></li>
      <li class="nv-tree__row is-l1"><span class="nv-tree__chev">${icons.chevron}</span><span class="nv-tree__ico">${icons.folderOpen}</span><span>${c.tree.tableware}</span></li>
      <li class="nv-tree__row is-l2 is-selected" aria-selected="true"><span class="nv-tree__ico">${icons.file}</span><span>${c.tree.tableKids[0]}</span></li>
      <li class="nv-tree__row is-l2 is-focus-ring"><span class="nv-tree__ico">${icons.file}</span><span>${c.tree.tableKids[1]}</span></li>
      <li class="nv-tree__row is-l1 is-disabled" aria-disabled="true"><span class="nv-tree__chev flip-rtl">${icons.next}</span><span class="nv-tree__ico">${icons.folder}</span><span>${c.tree.archived}</span></li>
    </ul>
  </div>
  ${motionNote(l, copy.en.tree.motion, copy.ar.tree.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.breadcrumbs.title}</h2><p class="section__meta">${c.breadcrumbs.meta}</p></div>
  <div class="wide">
    <p class="cell__label">${c.states.bcDefault}</p>
    <div class="stack">
      <ol class="nv-bc"><li><span class="nv-bc__link">${c.breadcrumbs.trail[0]}</span></li>${sep}<li><span class="nv-bc__link is-focus-ring">${c.breadcrumbs.trail[1]}</span></li>${sep}<li><span class="nv-bc__cur" aria-current="page">${bdi(c.breadcrumbs.trail[2])}</span></li></ol>
      <ol class="nv-bc"><li><span class="nv-bc__link">${c.breadcrumbs.trunc[0]}</span></li>${sep}<li><span class="nv-bc__link">${c.breadcrumbs.trunc[1]}</span></li>${sep}<li><span class="nv-bc__link">${c.breadcrumbs.trunc[2]}</span></li>${sep}<li><span class="nv-bc__cur" aria-current="page">${c.breadcrumbs.trunc[3]}</span></li></ol>
    </div>
  </div>
  ${motionNote(l, copy.en.breadcrumbs.motion, copy.ar.breadcrumbs.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.demo.title}</h2><p class="section__meta">${c.demo.meta}</p></div>
  <div class="demo-shell">
    <ol class="nv-bc"><li><span class="nv-bc__link">${c.breadcrumbs.trail[0]}</span></li>${sep}<li><span class="nv-bc__cur" aria-current="page">${c.demo.heading}</span></li></ol>
    <div class="demo-head"><div><h3>${c.demo.heading}</h3><p>${c.demo.sub}</p></div><span data-slot="badge" class="ts-badge ts-badge--default">${mateName("giza", l)}</span></div>
    <div class="nv-tabs" role="tablist">
      <span class="nv-tab" role="tab">${c.tabs.items[0]}</span>
      <span class="nv-tab is-active" role="tab" aria-selected="true">${c.tabs.items[1]}</span>
      <span class="nv-tab" role="tab">${c.tabs.items[2]}</span>
    </div>
    <div class="demo-grid">
      <ul class="nv-tree" role="tree">
        <li class="nv-tree__row"><span class="nv-tree__chev">${icons.chevron}</span><span class="nv-tree__ico">${icons.folderOpen}</span><span>${c.tree.root}</span></li>
        <li class="nv-tree__row is-l1"><span class="nv-tree__chev">${icons.chevron}</span><span class="nv-tree__ico">${icons.folderOpen}</span><span>${c.tree.tableware}</span></li>
        <li class="nv-tree__row is-l2 is-selected" aria-selected="true"><span class="nv-tree__ico">${icons.file}</span><span>${c.tree.tableKids[0]}</span></li>
        <li class="nv-tree__row is-l2"><span class="nv-tree__ico">${icons.file}</span><span>${c.tree.tableKids[1]}</span></li>
      </ul>
      <div class="nv-acc">
        <div class="nv-acc__item is-open"><div class="nv-acc__trig"><span>${c.accordion.items[0].q}</span><span class="nv-acc__chev">${icons.chevron}</span></div><div class="nv-acc__panel">${c.accordion.items[0].a}</div></div>
        <div class="nv-acc__item"><div class="nv-acc__trig"><span>${c.accordion.items[1].q}</span><span class="nv-acc__chev">${icons.chevron}</span></div></div>
      </div>
    </div>
    <div class="demo-foot" style="justify-content:space-between">
      <span class="help-msg">${c.demo.skuCount}</span>
      <nav class="nv-pag" aria-label="Demo pagination">
        <span class="nv-pag__btn is-disabled flip-rtl">${icons.prev}</span>
        <span class="nv-pag__btn is-current" aria-current="page">${n(1)}</span>
        <span class="nv-pag__btn">${n(2)}</span>
        <span class="nv-pag__btn flip-rtl">${icons.next}</span>
      </nav>
    </div>
  </div>
</section>
</main>`;
}

writeBatch(import.meta.url, "navigation", "Navigation comp", css, body);
