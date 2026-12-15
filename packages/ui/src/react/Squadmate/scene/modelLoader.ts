"use client";

import * as T from "three";
import type { AgentSlug } from "../../../schemas/index.js";
import { createProceduralSquadmate } from "./proceduralSquadmate.js";

const assets = new Map<string, Promise<T.Object3D>>();

async function fetchModel(url: string) {
	const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
	const { scene } = await new GLTFLoader().loadAsync(url);
	const bounds = new T.Box3().setFromObject(scene);
	const height = bounds.max.y - bounds.min.y;
	if (!(height > 0)) throw new Error("Empty model");
	const center = bounds.getCenter(new T.Vector3());
	const model = new T.Group();
	model.add(scene);
	scene.position.sub(center.setY(bounds.min.y));
	model.scale.setScalar(360 / height);
	return model;
}

function materials(mesh: T.Mesh) {
	return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

// Keep the cached source off the GPU. Each mounted clone owns its disposable resources.
export async function loadHostedModel(slug: AgentSlug, baseUrl: string) {
	const url = `${baseUrl.replace(/\/+$/, "")}/${slug}.glb`;
	let asset = assets.get(url);
	if (!asset) {
		asset = fetchModel(url);
		assets.set(url, asset);
	}
	try {
		const [source, { clone }] = await Promise.all([asset, import("three/examples/jsm/utils/SkeletonUtils.js")]);
		const model = clone(source);
		model.traverse((node) => {
			if (!(node instanceof T.Mesh)) return;
			node.geometry = node.geometry.clone();
			const copies = materials(node).map((material) => {
				const copy = material.clone();
				for (const [key, value] of Object.entries(copy)) {
					if (value instanceof T.Texture) Reflect.set(copy, key, value.clone());
				}
				return copy;
			});
			node.material = Array.isArray(node.material) ? copies : copies[0];
		});
		return model;
	} catch {
		if (assets.get(url) === asset) assets.delete(url);
		return null;
	}
}

export async function loadModel(slug: AgentSlug, baseUrl?: string) {
	return (baseUrl && (await loadHostedModel(slug, baseUrl))) || createProceduralSquadmate(slug);
}

export function disposeModel(root: T.Object3D) {
	const resources = new Set<{ dispose(): void }>();
	root.traverse((node) => {
		if (node instanceof T.SkinnedMesh) resources.add(node.skeleton);
		if (!(node instanceof T.Mesh || node instanceof T.Line || node instanceof T.Points)) return;
		resources.add(node.geometry);
		for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
			resources.add(material);
			for (const value of Object.values(material)) if (value instanceof T.Texture) resources.add(value);
		}
	});
	for (const resource of resources) resource.dispose();
	root.removeFromParent();
}
