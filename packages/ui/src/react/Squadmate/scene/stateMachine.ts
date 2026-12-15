"use client";

import * as T from "three";
import type { AgentState } from "../../../schemas/index.js";
import { createPlayer, type Motion, type Pose, type SquadmateAction } from "./clips.js";
import { disposeModel } from "./modelLoader.js";

const { clamp, damp } = T.MathUtils;

function bindModel(model: T.Object3D) {
	// Apply offsets from the authored rest pose. Unrigged GLBs still get whole-body motion.
	const nodes = new Map<string, T.Object3D>();
	model.traverse((node) => {
		if (node.name) nodes.set(node.name, node);
	});
	function bind(name: string) {
		const node = nodes.get(name);
		if (!node) return;
		const { position, rotation, scale } = node;
		const origin = position.clone(),
			angles = rotation.clone(),
			size = scale.clone();
		return {
			node,
			move(x: number, y: number, z: number) {
				position.set(origin.x + x, origin.y + y, origin.z + z);
			},
			rotate(x: number, y: number, z: number) {
				rotation.set(angles.x + x, angles.y + y, angles.z + z);
			},
			stretch(x: number, y: number) {
				scale.set(size.x * x, size.y * y, size.z);
			},
		};
	}
	const torso = bind("torso"),
		crown = bind("crown"),
		mouth = bind("mouth");
	const sides = ["L", "R"].map((side) => ({
		s: side === "L" ? -1 : 1,
		eye: bind(`eye${side}`),
		lid: bind(`eyelid${side}`),
		brow: bind(`brow${side}`),
		pupil: bind(`pupil${side}`),
		shoulder: bind(`shoulder${side}`),
		elbow: bind(`elbow${side}`),
		hand: bind(`hand${side}`),
		hip: bind(`hip${side}`),
		knee: bind(`knee${side}`),
		boot: bind(`boot${side}`),
	}));
	const unit = 1 / model.scale.y;
	return (p: Pose, x: number, y: number, blink: number) => {
		torso?.move(p.sway * unit, -93 * p.squash * unit, 0);
		torso?.stretch(1 + p.squash * 0.38, 1 - p.squash);
		torso?.rotate(p.pitch + y * 0.055, x * 0.16, p.tilt);
		crown?.move(0, p.tip * unit, 0);
		const round = Math.max(p.alert, p.sleep, p.think);
		mouth?.stretch(1 + 0.11 * p.joy - 0.72 * round, 1 + 0.28 * p.joy - 0.78 * round);
		const open = (1 - blink) * (1 - p.sleep) * (1 + 0.12 * p.alert);
		for (const { s, eye, lid, brow, pupil, shoulder, elbow, hand, hip, knee, boot } of sides) {
			if (eye) {
				eye.node.visible = open > 0.08;
				eye.stretch(1, Math.max(0.01, open));
			}
			if (lid) lid.node.visible = open <= 0.08;
			pupil?.move(4 * x * unit, (-4 * y + 4 * p.think) * unit, 0);
			brow?.move(0, (6 * p.alert - 4 * p.sleep + 4 * s * p.think) * unit, 0);
			brow?.rotate(0, 0, s * (0.06 + 0.31 * p.alert - 0.26 * p.sleep));
			const raise = s < 0 ? p.left : p.right,
				chin = s < 0 ? 0 : p.think;
			shoulder?.rotate(s * p.swing - 0.32 - chin * 0.98, -s * 0.12, s * (raise * 0.81 - 0.04) - chin * 0.52);
			shoulder?.move(0, 0, chin * 47 * unit);
			elbow?.rotate(-0.48 - chin * 1.34, 0, s * (raise * 0.19 - 0.36) - chin * 0.8);
			hand?.rotate(0.2, 0, s * raise * 0.48 - (s < 0 ? p.wrist : 0));
			const lift = s < 0 ? p.heel : p.toe;
			const stride = (-s * p.step) / 70 - p.tuck * 0.8;
			const bend = lift / 70 + p.tuck * 0.76;
			hip?.rotate(stride, 0, 0);
			knee?.rotate(bend, 0, 0);
			boot?.rotate(-stride - bend + 0.009 * lift, 0, 0);
			// Counter the leg arcs in the knee's local frame to plant the supporting boot.
			const angle = stride + bend;
			const dy = lift + p.tuck * 14 - p.planted - 31 * (1 - Math.cos(stride)) - 35 * (1 - Math.cos(angle));
			const dz = s * p.step + 22 * p.tuck + 31 * Math.sin(stride) + 35 * Math.sin(angle);
			boot?.move(
				0,
				(dy * Math.cos(angle) + dz * Math.sin(angle)) * unit,
				(dz * Math.cos(angle) - dy * Math.sin(angle)) * unit,
			);
		}
	};
}

function contactShadow() {
	const pixels = new Uint8Array(64 * 64 * 4);
	for (let i = 0; i < 4096; i++) {
		const radius = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32;
		pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - radius * radius) ** 3)], 4 * i);
	}
	const map = new T.DataTexture(pixels, 64, 64);
	map.magFilter = T.LinearFilter;
	map.needsUpdate = true;
	const shadow = new T.Mesh(
		new T.PlaneGeometry(365, 240),
		new T.MeshBasicMaterial({ map, color: 0x311609, transparent: true, depthWrite: false }),
	);
	shadow.rotation.x = -Math.PI / 2;
	return shadow;
}

export function createStateMachine(initial: T.Object3D) {
	const scene = new T.Scene(),
		camera = new T.OrthographicCamera(-250, 250, 250, -250, 1, 4000);
	camera.position.set(0, 350, 1100);
	camera.lookAt(0, 207, 0);
	camera.updateMatrixWorld();
	const key = new T.DirectionalLight(0xffe9d9, 2),
		rim = new T.DirectionalLight(0xffd5bd, 1.6),
		fill = new T.HemisphereLight(0xffffff, 0xffe9d9, 1.75);
	key.position.set(-4, 7, 4);
	rim.position.set(4, 3, -4);
	const shadow = contactShadow(),
		walker = new T.Group();
	scene.add(key, rim, fill, shadow, walker);
	const player = createPlayer();
	let model = initial,
		animate = bindModel(model);
	walker.add(model);
	let helper: T.SkeletonHelper | undefined;
	function setShowSkeleton(show: boolean) {
		if (!helper && show) {
			helper = new T.SkeletonHelper(model);
			helper.renderOrder = 20;
			scene.add(helper);
		}
		if (helper) helper.visible = show;
	}
	let state: AgentState = "idle",
		action: SquadmateAction | undefined;
	let unrigged = !model.getObjectByName("torso");
	let heading = 0;
	let speed = 1,
		elapsed = 0,
		aspect = 0;
	const look = new T.Vector2(),
		target = new T.Vector2();
	let destination: T.Vector3 | undefined;
	function play(motion: Motion, duration = 0.24) {
		destination = undefined;
		player.play(motion, duration);
	}
	function walkTo(x: number, z: number) {
		const limit = Math.max(0, camera.right - 156);
		destination = new T.Vector3(clamp(x, -limit, limit), 0, clamp(z, -140, 140));
		player.play("walk");
	}
	function update(seconds: number, ratio = 1) {
		if (aspect !== ratio) {
			aspect = ratio;
			camera.top = Math.max(263, 206 / ratio);
			camera.bottom = -camera.top;
			camera.right = camera.top * ratio;
			camera.left = -camera.right;
			camera.updateProjectionMatrix();
			const limit = Math.max(0, camera.right - 156);
			walker.position.x = clamp(walker.position.x, -limit, limit);
			if (destination) destination.x = clamp(destination.x, -limit, limit);
		}
		const dt = seconds * speed;
		elapsed += dt;
		if (player.update(dt)) player.play(state);
		const p = player.pose;
		const pos = walker.position;
		let yaw = 0;
		if (destination) {
			const dx = destination.x - pos.x,
				dz = destination.z - pos.z;
			const distance = Math.hypot(dx, dz),
				step = (dt * 128) / 0.92;
			yaw = Math.atan2(dx, dz);
			if (distance <= step) {
				pos.copy(destination);
				destination = undefined;
				player.play(state);
			} else {
				pos.x += (dx * step) / distance;
				pos.z += (dz * step) / distance;
			}
		}
		look.lerp(target, 1 - Math.exp(-10 * dt));
		pos.y = p.lift;
		shadow.position.set(pos.x, 0, pos.z);
		shadow.scale.setScalar(1 + p.lift * 0.004);
		shadow.material.opacity = 0.52 / (1 + p.lift * 0.036);
		heading = damp(heading, yaw, 12, dt);
		walker.rotation.y = heading + p.turn * walker.scale.x + look.x * (unrigged ? 0.17 : 0);
		if (unrigged) {
			walker.rotation.x = p.pitch + look.y * 0.055;
			walker.rotation.z = p.tilt;
			walker.scale.y = 1 - p.squash;
		}
		const blink = Math.max(0, 1 - Math.abs((elapsed % 4) - 3.7) / 0.11);
		animate(p, look.x * walker.scale.x, look.y, blink);
	}
	return {
		scene,
		camera,
		update,
		walkTo,
		setShowSkeleton,
		get motion() {
			return player.motion;
		},
		setState(next: AgentState, nextAction?: SquadmateAction, duration = 0.24) {
			if (state === next && action === nextAction) return;
			state = next;
			if (nextAction && action === nextAction && player.motion === nextAction) return;
			if (nextAction === "jump" && action === "jump") {
				play(state, duration);
				return;
			}
			action = nextAction;
			play(action ?? state, duration);
		},
		setModel(next: T.Object3D) {
			const show = helper?.visible;
			if (helper) disposeModel(helper);
			helper = undefined;
			disposeModel(model);
			model = next;
			unrigged = !model.getObjectByName("torso");
			walker.rotation.x = walker.rotation.z = 0;
			walker.scale.y = 1;
			animate = bindModel(model);
			walker.add(model);
			if (show) setShowSkeleton(true);
		},
		setLookTarget(x: number, y: number) {
			target.set(clamp(x, -1, 1), clamp(y, -1, 1));
		},
		walkFromPointer(x: number, y: number) {
			const ray = new T.Raycaster();
			ray.setFromCamera(new T.Vector2(x, -y), camera);
			const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3());
			if (hit) walkTo(hit.x, hit.z);
		},
		setTheme(theme: "light" | "dark") {
			const dark = theme === "dark";
			key.intensity = dark ? 1.6 : 2;
			fill.intensity = dark ? 1.22 : 1.75;
			rim.intensity = dark ? 3.1 : 1.6;
			rim.color.set(dark ? 0xa8cfff : 0xffd5bd);
		},
		setDirection(dir: "ltr" | "rtl") {
			walker.scale.x = dir === "rtl" ? -1 : 1;
		},
		setSpeed(rate: number) {
			speed = Number.isFinite(rate) ? Math.max(0, rate) : 1;
		},
		dispose() {
			player.dispose();
			disposeModel(scene);
			scene.clear();
		},
	};
}
