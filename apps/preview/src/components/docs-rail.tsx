import { CopyButton } from "@tensquads/ui/react";

export type DocsTocItem = {
	id: string;
	label: string;
	active?: boolean;
};

function ListIcon() {
	return (
		<span className="sl-toc-inline__icon sl-flip-rtl" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
			</svg>
		</span>
	);
}

function ChevronDownIcon() {
	return (
		<span className="sl-toc-inline__icon sl-toc-inline__chev" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m6 9 6 6 6-6" />
			</svg>
		</span>
	);
}

export function DocsOnThisPage({ title, items }: { title: string; items: readonly DocsTocItem[] }) {
	return (
		<div className="doc-toc">
			<div className="doc-toc__head">
				<ListIcon />
				<span>{title}</span>
			</div>
			<nav aria-label={title}>
				{items.map((item) => (
					<a key={item.id} href={`#${item.id}`} aria-current={item.active ? "location" : undefined}>
						{item.label}
					</a>
				))}
			</nav>
		</div>
	);
}

export function DocsAskAgentCard({
	title,
	lead,
	prompt,
	labels,
}: {
	title: string;
	lead: string;
	prompt: string;
	labels: { copy: string; copied: string; failed: string };
}) {
	return (
		<section className="doc-agent-card">
			<h2>{title}</h2>
			<p>{lead}</p>
			<CopyButton value={prompt} variant="solid" size="sm" pill labels={labels} />
		</section>
	);
}

export function DocsTocDisclosure({ title, items }: { title: string; items: readonly DocsTocItem[] }) {
	return (
		<details className="sl-toc-inline">
			<summary>
				<ListIcon />
				<span>{title}</span>
				<ChevronDownIcon />
			</summary>
			<nav aria-label={title}>
				{items.map((item) => (
					<a key={item.id} href={`#${item.id}`} aria-current={item.active ? "location" : undefined}>
						{item.label}
					</a>
				))}
			</nav>
		</details>
	);
}
