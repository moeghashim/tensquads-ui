import tokens from "../../../design/tokens.json";
import type { siteCopy } from "./copy";
import { motionTokenUses } from "./motion-copy";
import type { Locale } from "./state";

export type DesignCopy = (typeof siteCopy)[Locale]["designSystem"];
export type Token = { name: string; value: string | { light: string; dark: string }; usage: string };

export function variable(name: string) {
	return `--ts-${name}`;
}

const primitiveNames = /^(gray|blue|green|red|orange|yellow|purple|pink|alpha)-/;
const statusNames = /^(info|warning|caution|danger|success|discovery)-/;
const workflowNames = /^(node-|tint-|branch-|edge|connection-line|handle|toolbar-bg|dot-grid)/;

const colours = tokens.color.tokens;
export const primitives = new Map<string, Token[]>();
for (const token of colours) {
	const family = primitiveNames.exec(token.name)?.[1];
	if (!family) continue;
	const group = primitives.get(family) ?? [];
	group.push(token);
	primitives.set(family, group);
}
export const colourGroups: { id: string; label: "coreRoles" | "statusColours" | "workflowColours"; rows: Token[] }[] = [
	{
		id: "roles",
		label: "coreRoles",
		rows: colours.filter(
			({ name }) => !primitiveNames.test(name) && !statusNames.test(name) && !workflowNames.test(name),
		),
	},
	{ id: "status", label: "statusColours", rows: colours.filter(({ name }) => statusNames.test(name)) },
	{ id: "workflow-colours", label: "workflowColours", rows: colours.filter(({ name }) => workflowNames.test(name)) },
];

export function logoGroups(copy: DesignCopy) {
	return [
		{ title: copy.signal, files: ["logo.svg", "logo-dark.svg", "logo-512.png", "logo-dark-512.png"] },
		{ title: copy.wordmark, files: ["wordmark.svg", "wordmark-dark.svg"] },
		{
			title: copy.oneColour,
			files: ["logo-mono.svg", "logo-mono-reversed.svg", "wordmark-mono.svg", "wordmark-mono-reversed.svg"],
		},
		{
			title: copy.appIcons,
			files: [
				"app-icon.svg",
				"app-icon-512.png",
				"favicon.svg",
				"favicon-32.png",
				"favicon-16.png",
				"apple-touch-icon.png",
			],
		},
	];
}

export function motionTokenRows(locale: Locale) {
	const tokensByName = new Map(
		[...tokens.duration.tokens, ...tokens.easing.tokens].map((token) => [token.name, token]),
	);
	return Object.entries(motionTokenUses).flatMap(([name, uses]) => {
		const token = tokensByName.get(name);
		return token ? [{ ...token, usage: uses[locale === "ar" ? 1 : 0] }] : [];
	});
}

export const springs = (["snappy", "smooth", "bouncy", "gentle"] as const).map((name) => {
	const easing = tokens.easing.tokens.find((token) => token.name === `spring-${name}`);
	const duration = tokens.duration.tokens.find((token) => token.name === `duration-spring-${name}`);
	if (!easing || !duration) throw new Error(`Missing spring tokens for ${name}`);
	const samples = easing.value.slice("linear(".length, -1).split(",").map(Number);
	return {
		name,
		easing,
		duration,
		points: samples.map((y, i) => `${(100 * i) / (samples.length - 1)},${36 - y * 28}`).join(" "),
	};
});
