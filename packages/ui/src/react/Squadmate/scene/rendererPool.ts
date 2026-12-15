"use client";

import { type Camera, type Scene, WebGLRenderer } from "three";

type Stage = {
	scene: Scene;
	camera: Camera;
	update: (seconds: number, aspect: number) => void;
	dispose: () => void;
};
type Entry = {
	canvas: HTMLCanvasElement;
	context: CanvasRenderingContext2D;
	stage: Stage;
	ready?: () => void;
	fallback: () => void;
	visible: boolean;
};

export function createRenderer() {
	if (typeof document === "undefined" || typeof WebGL2RenderingContext === "undefined") return null;
	try {
		const canvas = document.createElement("canvas");
		const options = {
			alpha: true,
			antialias: true,
			preserveDrawingBuffer: false,
			powerPreference: "default",
		} as const;
		const context = canvas.getContext("webgl2", options) as WebGL2RenderingContext | null;
		if (!context || context.isContextLost()) return null;
		return new WebGLRenderer({ ...options, canvas, context });
	} catch {
		return null;
	}
}

let shared: ReturnType<typeof createPool> | undefined;

function createPool(renderer: WebGLRenderer) {
	const entries = new Map<HTMLCanvasElement, Entry>();
	let frame: number | undefined;
	let last: number | undefined;
	let cursor = 0;
	let failed = false;
	const observer =
		typeof IntersectionObserver === "undefined"
			? null
			: new IntersectionObserver((changes) => {
					for (const change of changes) {
						const entry = entries.get(change.target as HTMLCanvasElement);
						if (entry) entry.visible = change.isIntersecting;
					}
					schedule();
				});
	function schedule() {
		if (failed || document.hidden || !Array.from(entries.values()).some((entry) => entry.visible)) {
			if (frame !== undefined) cancelAnimationFrame(frame);
			frame = undefined;
			last = undefined;
		} else if (frame === undefined) frame = requestAnimationFrame(draw);
	}
	function remove(entry: Entry) {
		if (entries.get(entry.canvas) !== entry) return;
		entries.delete(entry.canvas);
		observer?.unobserve(entry.canvas);
		entry.stage.dispose();
		schedule();
		if (!entries.size) {
			shared = undefined;
			observer?.disconnect();
			document.removeEventListener("visibilitychange", schedule);
			renderer.domElement.removeEventListener("webglcontextlost", lost);
			renderer.dispose();
			if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
		}
	}
	function lost() {
		failed = true;
		for (const entry of [...entries.values()]) {
			remove(entry);
			entry.fallback();
		}
	}
	function draw(now: number) {
		frame = undefined;
		if (document.hidden) return;
		const dt = Math.min(0.1, (now - (last ?? now)) / 1000);
		last = now;
		const ratio = Math.min(window.devicePixelRatio || 1, 2);
		const buffer = renderer.domElement;
		const visible = Array.from(entries.values()).filter((entry) => entry.visible);
		if (!visible.length) return;
		const start = cursor % visible.length;
		const deadline = performance.now() + 12;
		let rendered = 0;
		for (let i = 0; i < visible.length; i++) {
			if (rendered > 0 && performance.now() >= deadline) break;
			const entry = visible[(start + i) % visible.length];
			if (!entry || entries.get(entry.canvas) !== entry) continue;
			const { canvas, stage, context } = entry;
			const w = Math.round(canvas.clientWidth * ratio),
				h = Math.round(canvas.clientHeight * ratio);
			if (!w || !h) continue;
			try {
				if (canvas.width !== w) canvas.width = w;
				if (canvas.height !== h) canvas.height = h;
				if (buffer.width !== w || buffer.height !== h) renderer.setSize(w, h, false);
				stage.update(dt, w / h);
				renderer.render(stage.scene, stage.camera);
				if (renderer.getContext().isContextLost()) return lost();
				context.clearRect(0, 0, w, h);
				context.drawImage(buffer, 0, 0, w, h);
			} catch {
				remove(entry);
				entry.fallback();
				continue;
			}
			rendered++;
			const ready = entry.ready;
			entry.ready = undefined;
			ready?.();
		}
		cursor = (start + Math.max(1, rendered)) % visible.length;
		schedule();
	}
	document.addEventListener("visibilitychange", schedule);
	renderer.domElement.addEventListener("webglcontextlost", lost);
	return {
		add(entry: Entry) {
			entries.set(entry.canvas, entry);
			observer?.observe(entry.canvas);
			schedule();
			return () => remove(entry);
		},
	};
}

export function registerScene(canvas: HTMLCanvasElement, stage: Stage, ready: () => void, fallback: () => void) {
	if (typeof WebGL2RenderingContext === "undefined") return null;
	const context = canvas.getContext("2d");
	if (!context) return null;
	if (!shared) {
		const renderer = createRenderer();
		if (!renderer) return null;
		shared = createPool(renderer);
	}

	return shared.add({
		canvas,
		context,
		stage,
		ready,
		fallback,
		visible: typeof IntersectionObserver === "undefined",
	});
}
