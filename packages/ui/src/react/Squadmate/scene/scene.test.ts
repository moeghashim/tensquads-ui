"use client";

import { render } from "@testing-library/react";
import { createElement } from "react";
import * as T from "three";
import { type GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, expect, it, vi } from "vitest";
import { AGENT_SLUG_TO_ROLE, AgentSlugSchema, AgentStateSchema } from "../../../schemas/index.js";
import { PALETTES } from "../../../squadmates/mascots.js";
import { getClip } from "./clips.js";
import { disposeModel, loadModel } from "./modelLoader.js";
import { createProceduralSquadmate } from "./proceduralSquadmate.js";
import { createRenderer, registerScene } from "./rendererPool.js";
import { SquadmateCanvas3D } from "./SquadmateCanvas3D.js";
import { createStateMachine } from "./stateMachine.js";

const gpu = vi.hoisted(() => ({ render: vi.fn(), dispose: vi.fn(), release: vi.fn() }));
vi.mock("three", async (importOriginal) => ({
	...(await importOriginal<typeof import("three")>()),
	WebGLRenderer: class {
		domElement: HTMLCanvasElement;
		context: WebGL2RenderingContext;
		constructor({ canvas, context }: { canvas: HTMLCanvasElement; context: WebGL2RenderingContext }) {
			this.domElement = canvas;
			this.context = context;
		}
		getContext() {
			return this.context;
		}
		setSize(w: number, h: number) {
			this.domElement.width = w;
			this.domElement.height = h;
		}
		render = gpu.render;
		dispose = gpu.dispose;
		forceContextLoss = gpu.release;
	},
}));

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});

it.each(AgentSlugSchema.options)("builds the shared rig and palette for %s", (slug) => {
	const root = createProceduralSquadmate(slug);
	expect(root.name).toBe("root");
	const colors = new Set<string>();
	root.traverse((node) => {
		if (node instanceof T.Mesh) colors.add(`#${node.material.color.getHexString().toUpperCase()}`);
	});
	expect(colors).toContain(PALETTES[AGENT_SLUG_TO_ROLE[slug]]?.base);
	function chain(...names: string[]) {
		let parent: T.Object3D = root;
		for (const name of names) {
			const child = parent.getObjectByName(name);
			expect(child?.parent).toBe(parent);
			if (child) parent = child;
		}
	}
	chain("pelvis", "torso", "crown");
	chain("pelvis", "torso", "face", "mouth");
	for (const side of ["L", "R"]) {
		for (const name of ["eye", "eyelid", "brow"]) chain("pelvis", "torso", "face", name + side);
		chain("pelvis", "torso", `arm${side}`, `shoulder${side}`, `elbow${side}`, `hand${side}`);
		chain("pelvis", `leg${side}`, `hip${side}`, `knee${side}`, `boot${side}`);
	}
	disposeModel(root);
});

it("crossfades every state and action, including interrupted fades", () => {
	const fade = vi.spyOn(T.AnimationAction.prototype, "crossFadeTo");
	const root = createProceduralSquadmate("petra");
	const stage = createStateMachine(root);
	for (const state of AgentStateSchema.options) {
		expect(getClip(state).validate()).toBe(true);
		stage.setState(state);
		stage.update(0.07);
		expect(stage.motion).toBe(state);
	}
	for (const action of ["walk", "run", "jump", "wave"] as const) {
		expect(getClip(action).validate()).toBe(true);
		stage.setState("idle", action);
		stage.update(0.3);
		expect(stage.motion).toBe(action);
	}
	expect(fade).toHaveBeenCalledWith(expect.any(T.AnimationAction), 0.24, false);
	expect(root.getObjectByName("shoulderL")?.rotation.z).toBeLessThan(-1);
	stage.dispose();
});

it("lands a single jump in the latest underlying state and walks to a target", () => {
	const root = createProceduralSquadmate("machu");
	const stage = createStateMachine(root);
	stage.setState("planning", "jump");
	stage.update(0.55);
	expect(root.parent?.position.y).toBeGreaterThan(70);
	stage.setState("checking", "jump");
	stage.setSpeed(0);
	stage.update(2);
	expect(stage.motion).toBe("jump");
	stage.setSpeed(1);
	stage.update(0.7);
	expect(stage.motion).toBe("checking");
	stage.setDirection("rtl");
	stage.setShowSkeleton(true);
	stage.setTheme("dark");
	stage.setLookTarget(1, 0);
	stage.walkTo(60, 30);
	expect(stage.motion).toBe("walk");
	stage.update(1);
	stage.update(0.25);
	expect(root.parent?.position.toArray()).toEqual([60, 0, 30]);
	expect(root.parent?.scale.x).toBe(-1);
	expect(stage.motion).toBe("checking");
	expect(stage.scene.children.some((node) => node instanceof T.SkeletonHelper && node.visible)).toBe(true);
	stage.dispose();
	expect(stage.scene.children).toHaveLength(0);
});

it("needs no URL and falls back silently on a failed hosted model", async () => {
	const load = vi.spyOn(GLTFLoader.prototype, "loadAsync").mockRejectedValue(new Error("404"));
	const error = vi.spyOn(console, "error");
	const local = await loadModel("pisa");
	expect(load).not.toHaveBeenCalled();
	const missing = await loadModel("pisa", "/missing/");
	expect(load).toHaveBeenCalledWith("/missing/pisa.glb");
	expect(error).not.toHaveBeenCalled();
	for (const model of [local, missing]) {
		expect(model.getObjectByName("torso")).toBeDefined();
		disposeModel(model);
	}
});

it("shares pending requests and gives each clone independent resources", async () => {
	const scene = new T.Group();
	const mesh = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial());
	mesh.name = "body";
	scene.add(mesh);
	const load = vi.spyOn(GLTFLoader.prototype, "loadAsync").mockResolvedValue({ scene } as GLTF);
	const [a, b] = await Promise.all([loadModel("rio", "/models"), loadModel("rio", "/models/")]);
	expect(load).toHaveBeenCalledTimes(1);
	const first = a.getObjectByName("body") as T.Mesh;
	const second = b.getObjectByName("body") as T.Mesh;
	expect(first.geometry).not.toBe(second.geometry);
	expect(first.material).not.toBe(second.material);
	const dispose = vi.spyOn(first.geometry, "dispose");
	disposeModel(a);
	expect(dispose).toHaveBeenCalledOnce();
	disposeModel(b);
});

it("keeps the poster when WebGL is unavailable", () => {
	vi.stubGlobal("WebGL2RenderingContext", undefined);
	expect(createRenderer()).toBeNull();
	const onFallback = vi.fn();
	const view = render(createElement(SquadmateCanvas3D, { slug: "petra", state: "idle", onFallback }));
	expect(onFallback).toHaveBeenCalledOnce();
	view.unmount();
});

it("blits 13 scenes from one context, pauses when hidden and releases on loss", () => {
	vi.spyOn(performance, "now").mockReturnValue(0);
	const blit = vi.fn();
	const gl = { isContextLost: vi.fn(() => false) };
	vi.stubGlobal("WebGL2RenderingContext", class {});
	vi.stubGlobal("devicePixelRatio", 3);
	const getContext = vi
		.spyOn(HTMLCanvasElement.prototype, "getContext")
		.mockImplementation((kind: string) =>
			kind === "webgl2"
				? (gl as unknown as WebGL2RenderingContext)
				: ({ clearRect: vi.fn(), drawImage: blit } as unknown as CanvasRenderingContext2D),
		);
	const raf = vi.fn((_callback: FrameRequestCallback) => 42);
	const cancel = vi.fn();
	vi.stubGlobal("requestAnimationFrame", raf);
	vi.stubGlobal("cancelAnimationFrame", cancel);
	const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
	const dispose = vi.fn(),
		ready = vi.fn(),
		fallback = vi.fn();
	const remove = Array.from({ length: 13 }, () => {
		const canvas = document.createElement("canvas");
		Object.defineProperties(canvas, { clientWidth: { value: 100 }, clientHeight: { value: 80 } });
		return registerScene(
			canvas,
			{ scene: new T.Scene(), camera: new T.Camera(), update: vi.fn(), dispose },
			ready,
			fallback,
		);
	});
	expect(getContext.mock.calls.filter(([kind]) => kind === "webgl2")).toHaveLength(1);
	expect(raf).toHaveBeenCalledOnce();
	raf.mock.calls[0]?.[0](10);
	expect(blit).toHaveBeenCalledTimes(13);
	expect(blit).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), 0, 0, 200, 160);
	expect(ready).toHaveBeenCalledTimes(13);
	hidden.mockReturnValue(true);
	document.dispatchEvent(new Event("visibilitychange"));
	expect(cancel).toHaveBeenCalledWith(42);
	hidden.mockReturnValue(false);
	document.dispatchEvent(new Event("visibilitychange"));
	expect(raf).toHaveBeenCalledTimes(3);
	remove[0]?.();
	expect(dispose).toHaveBeenCalledOnce();
	gl.isContextLost.mockReturnValue(true);
	raf.mock.calls[2]?.[0](30);
	expect(fallback).toHaveBeenCalledTimes(12);
	for (const off of remove) off?.();
	expect(dispose).toHaveBeenCalledTimes(13);
	expect(gpu.dispose).toHaveBeenCalledOnce();
	expect(raf).toHaveBeenCalledTimes(3);
});

it("keeps a supporting boot planted through a walk stride", () => {
	const model = createProceduralSquadmate("petra");
	const stage = createStateMachine(model);
	stage.setState("idle", "walk", 0);
	for (let i = 0; i < 24; i++) {
		stage.update(getClip("walk").duration / 24);
		const heights = ["bootL", "bootR"].map(
			(name) => model.getObjectByName(name)?.getWorldPosition(new T.Vector3()).y ?? Infinity,
		);
		expect(Math.min(...heights)).toBeCloseTo(52, 3);
	}
	stage.dispose();
});

it("returns null if the browser refuses a WebGL context", () => {
	vi.stubGlobal("WebGL2RenderingContext", class {});
	vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
		throw new Error("No context");
	});
	expect(createRenderer()).toBeNull();
});
