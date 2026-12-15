"use client";

import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AGENT_SLUG_TO_ROLE, type AgentSlug } from "../../../schemas/index.js";
import { INK, PALETTES } from "../../../squadmates/mascots.js";

function put<A extends T.Object3D>(parent: T.Object3D, obj: A, x = 0, y = 0, z = 0) {
	parent.add(obj);
	obj.position.set(x, y, z);
	return obj;
}
function joint(parent: T.Object3D, name: string, x = 0, y = 0, z = 0) {
	const node = put(parent, new T.Bone(), x, y, z);
	node.name = name;
	return node;
}

export function createProceduralSquadmate(slug: AgentSlug) {
	const palette = PALETTES[AGENT_SLUG_TO_ROLE[slug]];
	if (!palette) throw new Error(`Missing palette for ${slug}`);
	const clay = (color: T.ColorRepresentation, roughness = 0.83) => new T.MeshStandardMaterial({ color, roughness });
	const base = clay(palette.base),
		light = clay(palette.light),
		deep = clay(palette.deep),
		limb = clay(palette.limb);
	const ink = clay(INK),
		milk = clay(0xffeed9),
		iris = clay(0x793a16, 0.27),
		pupil = clay(0x24110c, 0.14),
		shine = new T.MeshBasicMaterial(),
		leather = clay(0x874c34),
		sole = clay(0x593425),
		cream = clay(0xffddaa);
	const sphere = new T.SphereGeometry(1, 24, 16);
	function ball(parent: T.Object3D, m: T.Material, x: number, y: number, z: number, a: number, b = a, c = a) {
		const mesh = put(parent, new T.Mesh(sphere, m), x, y, z);
		mesh.scale.set(a, b, c);
		return mesh;
	}
	function block(parent: T.Object3D, m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
		return put(parent, new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(9, h / 3)), m), x, y, z);
	}
	function tube(parent: T.Object3D, m: T.Material, r: number, ...path: [number, number, number][]) {
		const curve = new T.CatmullRomCurve3(path.map((point) => new T.Vector3(...point)));
		return put(parent, new T.Mesh(new T.TubeGeometry(curve, 10, r, 8), m));
	}

	const root = new T.Bone();
	root.name = "root";
	const pelvis = joint(root, "pelvis", 0, 118);
	const torso = joint(pelvis, "torso", 0, 79);
	const crown = joint(torso, "crown", 0, 88);
	const face = joint(torso, "face");
	const round = slug === "rio" || slug === "zurich" || slug === "greenwich";
	const square = slug === "alexandria" || slug === "venice" || slug === "giza";
	if (square) block(torso, base, 0, -5, 0, 196, 172, 164);
	else if (round) ball(torso, base, 0, 0, 0, 110, slug === "rio" ? 145 : 112, 86);
	else {
		const profile = [
			[-94, 0],
			[-92, 74],
			[-81, 98],
			[-54, 104],
			[0, 99],
			[55, 94],
			[80, 86],
			[95, 64],
			[102, 0],
		] as const;
		const curve = new T.SplineCurve(profile.map(([y, r]) => new T.Vector2(r, y)));
		const body = put(torso, new T.Mesh(new T.LatheGeometry(curve.getPoints(48), 48), base));
		body.scale.z = 0.88;
		if (slug === "pisa") torso.rotation.z = -0.09;
	}

	function band(y: number, r: number, m: T.Material, width = 4, wave = 0) {
		const points = Array.from({ length: 48 }, (_, i) => {
			const a = (i * Math.PI) / 24;
			return new T.Vector3(r * Math.sin(a), y + wave * Math.sin(3 * a), r * 0.88 * Math.cos(a));
		});
		put(torso, new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 64, width, 8, true), m));
	}
	switch (slug) {
		case "petra":
			band(-60, 104, deep, 6, 5);
			band(-46, 104, light, 4, 5);
			band(78, 87, light, 5, 4);
			for (const i of [0, 1, 2]) ball(crown, base, 0, i * 16, 0, 82 - i * 19, 20, 70 - i * 16);
			ball(joint(crown, "finial", 0, 63), deep, 0, 0, 0, 22);
			break;
		case "pisa":
			for (const y of [-66, 78]) band(y, y < 0 ? 103 : 88, light, 7);
			put(crown, new T.Mesh(new T.CylinderGeometry(51, 57, 46, 32), base), 0, 22);
			for (let i = 0; i < 12; i++)
				ball(crown, deep, 54 * Math.sin((i * Math.PI) / 6), 23, 54 * Math.cos((i * Math.PI) / 6), 9, 17, 9);
			ball(crown, light, 0, 47, 0, 63, 10, 63);
			break;
		case "kyoto":
			for (const y of [-74, -59, -44, 71, 81]) band(y, y > 0 ? 88 : 102, deep, 3);
			block(crown, deep, 0, 7, 0, 126, 24, 106);
			block(crown, limb, 0, 23, 0, 158, 12, 115);
			block(torso, deep, 0, -92, 0, 151, 14, 135);
			tube(crown, deep, 5, [-30, 27, 0], [0, 58, 0], [30, 27, 0]);
			break;
		case "rio":
			ball(crown, base, -13, 5, 0, 64, 67, 60);
			ball(torso, limb, 61, -26, 0, 63, 76, 62);
			ball(torso, light, 0, -79, 0, 98, 26, 79);
			break;
		case "zurich":
			put(torso, new T.Mesh(new T.TorusGeometry(102, 11, 12, 64), deep));
			for (let i = 0; i < 36; i++) {
				const a = (i * Math.PI) / 18;
				block(torso, light, 110 * Math.sin(a), 110 * Math.cos(a), 0, 7, 10, 35).rotation.z = -a;
			}
			break;
		case "giza":
			for (let i = 0; i < 4; i++) {
				const size = 180 - i * 40;
				block(crown, i % 2 ? light : base, 0, i * 21 - 6, 0, size, 24, size * 0.9);
			}
			block(torso, deep, 0, -76, 0, 235, 34, 189);
			block(torso, limb, 0, -46, 0, 214, 26, 176);
			break;
		case "machu":
			for (const i of [0, 1]) block(torso, i ? limb : deep, 0, -79 + i * 27, 0, 234 - i * 18, 29, 191 - i * 9);
			ball(crown, base, -23, 0, 0, 58, 71, 55).rotation.z = -0.22;
			ball(crown, limb, 42, -9, 0, 46, 49, 48);
			break;
		case "angkor":
			for (let i = 0; i < 4; i++) ball(crown, i % 2 ? base : limb, 0, 14 * i, 0, 88 - i * 17, 16, 70 - i * 14);
			for (const i of [-1, 0, 1]) ball(crown, light, i * 11, 56, 0, 11, 29, 13).rotation.z = -i * 0.38;
			break;
		case "delphi":
			block(crown, light, 0, 6, 0, 228, 33, 162);
			for (const sign of [-1, 1]) {
				ball(crown, deep, sign * 94, 0, 75, 25);
				ball(crown, light, sign * 94, 0, 91, 14);
				for (const x of [71, 88]) ball(torso, limb, sign * x, -4, 48, 13, 84, 15);
			}
			break;
		case "sydney":
			for (const sign of [-1, 1])
				ball(crown, sign < 0 ? light : limb, sign * 42, -12, 0, 43, sign < 0 ? 96 : 74, 62).rotation.z = 0.47;
			band(-58, 95, deep, 6);
			break;
		case "greenwich":
			ball(crown, limb, 0, -18, 0, 92, 65, 82);
			block(crown, ink, 0, 13, 47, 14, 49, 70);
			ball(crown, clay(0xe7645d), 0, 61, 0, 17);
			break;
		case "alexandria":
			ball(crown, base, 0, -10, 0, 98, 54, 79);
			for (const y of [-62, 94]) {
				block(torso, deep, 0, y - 17, 80, 196, 10, 22);
				for (let i = -5; i <= 5; i++) block(torso, i % 2 ? light : limb, i * 16, y, 79, 14, 28 + (i % 3) * 4, 20);
			}
			break;
		case "venice":
			for (const sign of [-1, 1]) {
				block(torso, limb, sign * 96, -55, 0, 61, 84, 151);
				for (const x of [83, 108]) block(torso, deep, sign * x, -51, 78, 17, 32, 13);
			}
			for (const x of [-54, -18, 18, 54]) block(crown, light, x, 12, 0, 14, 47, 93);
			ball(crown, deep, 0, 39, 0, 86, 19, 66);
			tube(torso, light, 7, [-65, -89, 84], [0, -43, 85], [65, -89, 84]);
			break;
	}
	for (const side of ["L", "R"]) {
		const s = side === "L" ? -1 : 1;
		const eye = joint(face, `eye${side}`, s * 32, 30, 80);
		eye.rotation.y = s * 0.18;
		const gaze = joint(eye, `pupil${side}`, -s * 2, 0, 12);
		ball(eye, milk, 0, 0, 0, 22, 24, 13);
		ball(gaze, iris, 0, 0, 0, 14, 15, 5);
		ball(gaze, pupil, 0, 0, 3, 9, 11, 3);
		ball(gaze, shine, -4, 6, 6, 3.5);
		ball(gaze, shine, 5, -3, 6, 1.4);
		const lid = joint(face, `eyelid${side}`, s * 32, 30, 91);
		lid.visible = false;
		tube(lid, ink, 2, [-15, 1, 0], [0, -5, 2], [15, 1, 0]);
		tube(joint(face, `brow${side}`, s * 32, 60, 83), ink, 4, [-13, -1, 0], [0, 5, 2], [13, 0, 0]);
		const arm = joint(torso, `arm${side}`, s * 90, 0);
		const shoulder = joint(arm, `shoulder${side}`);
		const elbow = joint(shoulder, `elbow${side}`, s * 25, -34, 5);
		const hand = joint(elbow, `hand${side}`, 0, -36, 5);
		tube(shoulder, limb, 15, [0, 0, 0], [s * 17, -19, 3], [s * 25, -34, 5]);
		ball(elbow, limb, 0, 0, 0, 15);
		tube(elbow, limb, 14, [0, 0, 0], [0, -18, 3], [0, -36, 5]);
		ball(hand, limb, 0, 0, 0, 21, 20, 14);
		for (const i of [-1, 0, 1]) ball(hand, limb, 12 * i, -17 + Math.abs(i) * 3, 1, 8, 17, 8).rotation.z = i * 0.2;
		ball(hand, limb, -s * 17, -6, 8, 9, 15, 9).rotation.z = -s * 0.65;

		const leg = joint(pelvis, `leg${side}`, s * 52);
		const hip = joint(leg, `hip${side}`);
		const knee = joint(hip, `knee${side}`, 0, -31);
		const boot = joint(knee, `boot${side}`, 0, -35);
		boot.rotation.y = s * 0.19;
		ball(hip, limb, 0, -21, 0, 22, 39, 22);
		ball(knee, limb, 0, -18, 0, 21, 34, 21);
		ball(boot, leather, 0, 0, -4, 36, 37, 40);
		ball(boot, leather, 0, 22, -5, 37, 10, 41);
		ball(boot, leather, 0, -25, 15, 48, 28, 62);
		block(boot, sole, 0, -43, 12, 94, 18, 119);
		block(boot, cream, 0, -35, 12, 95, 5, 120);
		for (const y of [0, 9, 18]) tube(boot, cream, 2.6, [-14, y, 35], [0, y + 2, 40], [14, y, 35]);
	}
	ball(face, deep, 0, 7, 88, 14, 12, 12);
	const mouth = joint(face, "mouth", 0, -17, 90);
	const smile = new T.Shape();
	smile.moveTo(-24, 9);
	smile.quadraticCurveTo(0, 1, 24, 9);
	smile.bezierCurveTo(18, -28, -16, -28, -24, 9);
	put(mouth, new T.Mesh(new T.ShapeGeometry(smile), ink));
	ball(mouth, clay(0xe7645d), 0, -12, 1, 12, 5, 1);
	tube(mouth, milk, 2, [-17, 5, 1], [0, 2, 1], [17, 5, 1]);
	return root;
}
