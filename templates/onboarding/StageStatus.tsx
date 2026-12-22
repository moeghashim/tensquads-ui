"use client";

import { Badge } from "@tensquads/ui/react";
import { useState } from "react";

export interface StageStatusProps {
	readonly done: boolean;
	readonly runningLabel: string;
	readonly doneLabel: string;
}

/**
 * The confirmation in the work view when the work of a stage ends. It keeps its place in both
 * states, so nothing moves. The check draws once, and only if the owner saw the work run.
 */
export function StageStatus({ done, runningLabel, doneLabel }: StageStatusProps) {
	const [sawRunning] = useState(!done);
	return (
		<div className="ob-stage-status" data-state={done ? "done" : "running"} data-fresh={done && sawRunning}>
			<Badge tone={done ? "success" : "info"}>
				<span className="ob-stage-status__mark" aria-hidden="true">
					{done ? (
						<svg
							aria-hidden="true"
							viewBox="0 0 16 16"
							width="14"
							height="14"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
						>
							<path d="M3 8.5 6.5 12 13 4.5" pathLength="1" strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					) : (
						<span className="ob-working-dot" />
					)}
				</span>
				{done ? doneLabel : runningLabel}
			</Badge>
		</div>
	);
}
