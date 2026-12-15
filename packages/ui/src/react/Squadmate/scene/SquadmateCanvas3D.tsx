"use client";

import { type MouseEvent, useEffect, useRef } from "react";
import type { AgentSlug, AgentState } from "../../../schemas/index.js";
import type { SquadmateAction } from "./clips.js";
import type { createStateMachine } from "./stateMachine.js";

type Stage = ReturnType<typeof createStateMachine>;
export type SquadmateCanvas3DProps = {
	slug: AgentSlug;
	state: AgentState;
	action?: SquadmateAction;
	modelsBaseUrl?: string;
	theme?: "light" | "dark";
	direction?: "ltr" | "rtl";
	interactive?: boolean;
	showSkeleton?: boolean;
	speed?: number;
	blendDuration?: number;
	onReady?: () => void;
	onFallback?: () => void;
	className?: string;
};

function configure(stage: Stage, props: SquadmateCanvas3DProps) {
	stage.setState(props.state, props.action, props.blendDuration);
	stage.setSpeed(props.speed ?? 1);
	stage.setTheme(props.theme ?? "light");
	stage.setDirection(props.direction ?? "ltr");
	stage.setShowSkeleton(props.showSkeleton ?? false);
	if (!props.interactive) stage.setLookTarget(0, 0);
}

function point(event: MouseEvent<HTMLCanvasElement>): [number, number] {
	const rect = event.currentTarget.getBoundingClientRect();
	return [(2 * (event.clientX - rect.left)) / rect.width - 1, (2 * (event.clientY - rect.top)) / rect.height - 1];
}

export function SquadmateCanvas3D(props: SquadmateCanvas3DProps) {
	const { slug, modelsBaseUrl, interactive, className } = props;
	const ref = useRef<HTMLCanvasElement>(null);
	const current = useRef<Stage | null>(null);
	const latest = useRef(props);
	useEffect(() => {
		latest.current = props;
		if (current.current) configure(current.current, props);
	}, [props]);

	useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		let active = true;
		let unregister: (() => void) | null = null;
		function fallback() {
			if (!active) return;
			active = false;
			current.current = null;
			latest.current.onFallback?.();
		}
		async function mount(element: HTMLCanvasElement) {
			if (typeof WebGL2RenderingContext === "undefined") return fallback();
			const [{ registerScene }, { loadModel, loadHostedModel, disposeModel }, { createStateMachine }] =
				await Promise.all([import("./rendererPool.js"), import("./modelLoader.js"), import("./stateMachine.js")]);
			if (!active) return;
			const model = await loadModel(slug);
			if (!active) return disposeModel(model);
			const stage = createStateMachine(model);
			current.current = stage;
			configure(stage, latest.current);
			unregister = registerScene(element, stage, () => latest.current.onReady?.(), fallback);
			if (!unregister) {
				stage.dispose();
				return fallback();
			}
			if (modelsBaseUrl) {
				const hosted = await loadHostedModel(slug, modelsBaseUrl);
				if (!hosted) return;
				if (active) stage.setModel(hosted);
				else disposeModel(hosted);
			}
		}
		mount(canvas).catch(fallback);
		return () => {
			active = false;
			current.current = null;
			unregister?.();
		};
	}, [slug, modelsBaseUrl]);

	return (
		<canvas
			ref={ref}
			className={className}
			style={{ inlineSize: "100%", blockSize: "100%", display: "block" }}
			onPointerMove={interactive ? (event) => current.current?.setLookTarget(...point(event)) : undefined}
			onPointerLeave={() => current.current?.setLookTarget(0, 0)}
			onClick={interactive ? (event) => current.current?.walkFromPointer(...point(event)) : undefined}
		/>
	);
}

export default SquadmateCanvas3D;
