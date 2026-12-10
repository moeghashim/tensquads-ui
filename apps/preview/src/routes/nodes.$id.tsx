import { createFileRoute, notFound } from "@tanstack/react-router";
import { isWorkflowId } from "../../../../templates/workflow-builder/demo-workflows";
import { BuilderRoute } from "../components/nodes/builder";

export const Route = createFileRoute("/nodes/$id")({
	loader: ({ params: { id } }) => {
		if (!isWorkflowId(id)) throw notFound();
		return id;
	},
	component: () => <BuilderRoute id={Route.useLoaderData()} />,
});
