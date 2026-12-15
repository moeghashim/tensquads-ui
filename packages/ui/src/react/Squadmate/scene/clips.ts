"use client";

import * as T from "three";
import type { AgentState } from "../../../schemas/index.js";

export type SquadmateAction = "walk" | "run" | "jump" | "wave";
export type Motion = AgentState | SquadmateAction;

const { sin, cos, PI, abs, max, min } = Math,
	tau = 2 * PI;
const clamp = (n: number) => max(0, min(1, n)),
	ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// Pose channels and timing from the approved Petra rig, in studio units.
const lengths = {
	waiting: 6,
	running: 0.8,
	checking: 1.5,
	sentback: 4,
	blocked: 5,
	idle: 4,
	walk: 0.92,
	run: 0.56,
	jump: 1.16,
	wave: 1.5,
	planning: 2,
	done: 1.8,
	escalated: 1.12,
	dropped: 5,
};
function sample(name: Motion, t: number) {
	const u = clamp(t / lengths[name]),
		q = tau * u,
		w = sin(q),
		c = cos(q);
	const p = {
		lift: 0,
		planted: 0,
		squash: 0,
		sway: 0,
		tilt: 0,
		pitch: 0,
		turn: 0,
		step: 0,
		heel: 0,
		toe: 0,
		swing: 0,
		left: 0,
		right: 0,
		wrist: 0,
		think: 0,
		joy: 0,
		sleep: 0,
		alert: 0,
		tip: 0,
		tuck: 0,
	};
	switch (name) {
		case "waiting":
			Object.assign(p, { pitch: 0.04 * c, sway: 4 * w, toe: 4 * max(0, sin(2 * q)), sleep: 0.2 });
			break;
		case "running":
			Object.assign(p, { pitch: 0.15, swing: 0.38 * w, left: 0.35, right: 0.35, squash: 0.025 * c, tip: 3 * w });
			break;
		case "checking":
			Object.assign(p, { turn: 0.19 * w, pitch: 0.13, sleep: 0.38, think: 0.6, tilt: 0.04 * c });
			break;
		case "sentback":
			Object.assign(p, { pitch: 0.22 + 0.035 * w, tilt: -0.1, squash: 0.06, sleep: 0.32, tip: -6 });
			break;
		case "blocked":
			Object.assign(p, { left: 0.9 + 0.07 * c, right: 0.9 + 0.07 * c, alert: 0.56, tilt: 0.06 * w });
			break;
		case "idle":
			Object.assign(p, {
				sway: 3 * w,
				tilt: 0.023 * w,
				squash: 0.012 * c,
				tip: 2 * sin(q - 0.5),
				left: 0.045 * w,
			});
			break;
		case "walk":
		case "run": {
			const run = name === "run",
				k = run ? 1.5 : 1;
			Object.assign(p, {
				sway: 5 * c,
				tilt: 0.045 * c,
				pitch: run ? 0.24 : 0.075,
				turn: 0.15 * w,
				lift: (run ? 15 : 5) * c * c,
				planted: 5 * c * c,
				step: (32 * k * Math.asin(w) * 2) / PI,
				heel: 21 * k * max(0, -c),
				toe: 21 * k * max(0, c),
				swing: 0.76 * k * w,
				left: 0.22,
				right: 0.22,
				tip: -5 * k * sin(2 * q),
				joy: run ? 0.4 : 0,
			});
			break;
		}
		case "jump": {
			const air = clamp((u - 0.2) / 0.57),
				h = 4 * air * (1 - air),
				dip = sin(PI * clamp(u / 0.2)) + 0.86 * sin(PI * clamp((u - 0.77) / 0.23));
			Object.assign(p, {
				lift: 77 * h,
				squash: 0.14 * dip - 0.04 * sin(tau * air),
				left: 2.3 * h,
				right: 2.3 * h,
				tuck: h,
				joy: h,
				tip: -8 * sin(tau * air) + 5 * dip,
			});
			break;
		}
		case "wave":
			Object.assign(p, {
				left: 2.24 + 0.11 * c,
				wrist: 0.45 * sin(q * 3),
				tilt: -0.105 + 0.025 * w,
				joy: 0.8,
				sway: 5 * w,
				right: 0.12,
			});
			break;
		case "planning":
			Object.assign(p, {
				think: 1,
				tilt: 0.14 + 0.015 * c,
				turn: -0.12,
				toe: 9 * max(0, sin(3 * q)),
				pitch: 0.08,
			});
			break;
		case "done": {
			const h = abs(sin(q));
			Object.assign(p, {
				lift: 68 * h,
				left: 1.6 + 0.9 * h,
				right: 1.6 + 0.9 * h,
				joy: 1,
				tilt: 0.13 * w,
				tuck: h,
				turn: tau * ease((u - 0.23) / 0.54),
				squash: 0.09 * (1 - h),
			});
			break;
		}
		case "escalated":
			Object.assign(p, {
				lift: 43 * max(0, w),
				tilt: 0.105 * sin(5 * q),
				alert: 1,
				left: 1.2 + 0.2 * c,
				right: 1.2 + 0.2 * c,
				tip: 6 * sin(q * 4),
			});
			break;
		case "dropped":
			Object.assign(p, { sleep: 1, squash: 0.095 + 0.017 * c, tilt: 0.12, pitch: 0.19, tip: -7 + 2 * w });
			break;
	}
	return p;
}

export type Pose = ReturnType<typeof sample>;
const fields = Object.keys(sample("idle", 0)) as (keyof Pose)[];
function clip(name: string, frames: Pose[], duration: number) {
	const times = frames.map((_, i) => (i * duration) / Math.max(1, frames.length - 1));
	return new T.AnimationClip(
		name,
		duration,
		fields.map(
			(field) =>
				new T.NumberKeyframeTrack(
					`.${field}`,
					times,
					frames.map((frame) => frame[field]),
				),
		),
	);
}

const clips = new Map<Motion, T.AnimationClip>();
export function getClip(name: Motion) {
	let result = clips.get(name);
	if (!result) {
		const duration = lengths[name];
		result = clip(
			name,
			Array.from({ length: 61 }, (_, i) => sample(name, (i * duration) / 60)),
			duration,
		);
		clips.set(name, result);
	}
	return result;
}

export function createPlayer() {
	const pose = Object.assign(new T.Object3D(), sample("idle", 0));
	const mixer = new T.AnimationMixer(pose);
	let current = mixer.clipAction(getClip("idle")).play();
	let previous: T.AnimationAction | undefined;
	let remaining = 0;
	function play(name: Motion, duration = 0.24) {
		if (current.getClip().name === name) return;
		// Preserve the blended pose on interruption and unwrap Done's full turn.
		if (previous || current.getClip().name === "done") {
			const snapshot = clip("snapshot", [{ ...pose, turn: Math.atan2(sin(pose.turn), cos(pose.turn)) }], 1);
			mixer.stopAllAction();
			if (previous?.getClip().name === "snapshot") mixer.uncacheClip(previous.getClip());
			current = mixer.clipAction(snapshot).play();
		}
		previous = current;
		current = mixer.clipAction(getClip(name)).reset().setEffectiveWeight(1).play();
		if (name === "jump" || name === "done") {
			current.setLoop(T.LoopOnce, 1);
			current.clampWhenFinished = true;
		}
		remaining = duration;
		if (duration > 0) previous.crossFadeTo(current, duration, false);
		else previous.stop();
	}
	return {
		pose,
		play,
		get motion() {
			return current.getClip().name;
		},
		update(dt: number) {
			mixer.update(dt);
			remaining -= dt;
			if (previous && remaining <= 0) {
				previous.stop();
				if (previous.getClip().name === "snapshot") mixer.uncacheClip(previous.getClip());
				previous = undefined;
			}
			return current.getClip().name === "jump" && current.paused;
		},
		dispose() {
			mixer.stopAllAction();
			mixer.uncacheRoot(pose);
		},
	};
}
