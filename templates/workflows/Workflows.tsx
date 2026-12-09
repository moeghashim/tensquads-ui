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
