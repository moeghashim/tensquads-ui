import { createFileRoute, useRouter } from "@tanstack/react-router";
import { builderCopy } from "../../../../templates/workflow-builder/copy";
import { Workflows } from "../../../../templates/workflows/Workflows";
import { DocsLayout } from "../components/docs-layout";
import { DocsPageHeader, SiblingAreasSidebar, siblingAreasSidebarLabel } from "../components/docs-nav";
import { getPreviewState, readerSearch } from "../state";

export const Route = createFileRoute("/workflows")({
	component: WorkflowList,
});

function WorkflowList() {
	const search = readerSearch(Route.useSearch());
	const router = useRouter();
	const { locale } = getPreviewState(search);
	const copy = builderCopy[locale];
	return (
		<DocsLayout
			sidebarLabel={siblingAreasSidebarLabel(locale)}
			mainClassName="docs-main docs-main--index workflow-list"
			sidebar={<SiblingAreasSidebar locale={locale} search={search} active="workflows" />}
		>
			<DocsPageHeader locale={locale} title={copy.workflows} lead={copy.listLead} />
			<Workflows
				locale={locale}
				getHref={(id) => router.buildLocation({ to: "/nodes/$id", params: { id }, search }).href}
			/>
		</DocsLayout>
	);
}
