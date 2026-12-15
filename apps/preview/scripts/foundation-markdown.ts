import mascots from "../../../design/mascots/mascots.json";
import tokens from "../../../design/tokens.json";
import { squadmateCharacterName, squadmateStateLabel } from "../../../packages/ui/src/react/Squadmate/Squadmate";
import { AGENT_ROLE_TO_SLUG, AgentSlugSchema } from "../../../packages/ui/src/schemas";
import { AGENT_LOOP_STATES } from "../../../packages/ui/src/squadmates/roster";
import { tokens as resolvedTokens, type TokenName } from "../../../packages/ui/src/tokens/tokens";
import { siteCopy } from "../src/copy";
import { colourGroups, logoGroups, motionTokenRows, springs, primitives, type Token, variable } from "../src/foundations";
import { alarmSizes, mascotMotionCopy, mascotMotionPath, motionSizes, motionStates, motionSteps, stageActions, stageSpeeds } from "../src/mascot-motion-copy";
import { markdownPath } from "../src/markdown-path";
import { labCopy, motionCopy, recipes, recipeSpecs } from "../src/motion-copy";
import type { FoundationName } from "../src/reference";
import type { Locale } from "../src/state";
import { blocks, code, heading, item, table } from "./markdown-format";

const states = ["idle", ...AGENT_LOOP_STATES.map(({ id }) => id)] as const;

function tokenTable(
	rows: readonly Token[],
	locale: Locale,
	themed = rows.some(({ value }) => typeof value !== "string"),
) {
	const { designSystem: copy, theme } = siteCopy[locale];
	return table(
		[
			copy.variable,
			...(themed ? [theme.light, theme.dark] : [copy.value]),
			locale === "ar" ? copy.sourceUsage : copy.usage,
		],
		rows.map(({ name, usage }) => {
			const { light, dark } = resolvedTokens[name as TokenName];
			return [code(variable(name)), code(light), ...(themed ? [code(dark)] : []), usage];
		}),
	);
}

export function mascotStates(locale: Locale) {
	const copy = siteCopy[locale].designSystem;
	return table(
		[copy.mascotStates, copy.sourceUsage],
		states.map((state) => [
			squadmateStateLabel(state, locale),
			AGENT_LOOP_STATES.find(({ id }) => id === state)?.hint ?? "",
		]),
	);
}

export function mascotMotionMarkdown(locale: Locale) {
	const copy = mascotMotionCopy[locale];
	const separator = locale === "ar" ? "، " : ", ";
	return blocks(
		heading(2, copy.stageTitle),
		copy.hint,
		`**${copy.mascot}** — ${AgentSlugSchema.options.map((slug) => squadmateCharacterName(slug, locale)).join(separator)}`,
		`**${copy.moves}** — ${stageActions.map((action) => copy.actions[action]).join(separator)}`,
		`**${copy.state}** — ${motionStates.map(({ state }) => copy.states[state][0]).join(separator)}`,
		`**${copy.speed}** — ${stageSpeeds.map((speed) => `${speed.toLocaleString(locale)}×`).join(separator)}`,
		[copy.skeleton, copy.reduce, copy.pause].map((label) => `- ${label}`).join("\n"),
		heading(2, copy.principlesTitle),
		copy.principlesLead,
		...copy.principles.flatMap(([title, text]) => [heading(3, title), text]),
		heading(2, copy.statesTitle),
		copy.statesLead,
		...motionStates.map(({ state, kind }) => {
			const [name, motion, reason] = copy.states[state];
			return blocks(heading(3, name), `**${copy.kinds[kind]}**. ${motion}. ${reason}`);
		}),
		heading(2, copy.flowTitle),
		copy.flowLead,
		motionSteps.map(({ state }, index) => `${index + 1}. ${copy.states[state][0]}`).join("\n"),
		copy.flowHold,
		heading(2, copy.sizeTitle),
		copy.sizeLead,
		[...motionSizes.map(copy.pixels), ...alarmSizes.map(copy.alarmSize)].map((label) => `- ${label}`).join("\n"),
		heading(2, copy.specTitle),
		copy.specLead,
		table(copy.columns, motionStates.map(({ state, kind }) => {
			const [name, motion, , spec] = copy.states[state];
			return [name, copy.kinds[kind], motion, spec];
		})),
		heading(2, copy.guidanceTitle),
		heading(3, copy.doTitle),
		copy.do.map((text) => `- ${text}`).join("\n"),
		heading(3, copy.dontTitle),
		copy.dont.map((text) => `- ${text}`).join("\n"),
	);
}

export function foundationMarkdown(name: FoundationName, locale: Locale) {
	const copy = siteCopy[locale].designSystem;
	switch (name) {
		case "colour":
			return blocks(
				heading(2, copy.themes),
				copy.themeLead,
				...colourGroups.flatMap(({ label, rows }) => [heading(2, copy[label]), tokenTable(rows, locale, true)]),
				heading(2, copy.palette),
				copy.paletteLead,
				...Array.from(primitives, ([family, rows]) => blocks(`**${family}**`, tokenTable(rows, locale, true))),
			);
		case "typography":
			return blocks(
				heading(2, copy.fontFamilies),
				table(
					[copy.variable, copy.value],
					Object.entries(tokens.type.families).map(([name, value]) => [code(variable(`font-${name}`)), code(value)]),
				),
				heading(2, copy.styles),
				...tokens.type.groups.map(({ name, styles }) =>
					blocks(
						heading(3, name),
						table(
							[copy.variable, copy.size, copy.lineHeight, copy.weight, copy.tracking],
							styles.map((style) => [
								code(style.name),
								code(style.fontSize),
								code(style.lineHeight),
								code(style.fontWeight),
								code(style.letterSpacing),
							]),
						),
					),
				),
			);
		case "spacing":
		case "radius":
		case "shadow":
			return tokenTable(tokens[name].tokens, locale);
		case "motion": {
			const motion = motionCopy[locale];
			const lab = labCopy[locale];
			return blocks(
				heading(2, lab.title),
				heading(3, lab.compare),
				lab.hint,
				table(
					[motion.name, motion.value, motion.use],
					springs.flatMap(({ name, duration, easing }) =>
						[easing, duration].map((token) => [code(variable(token.name)), code(token.value), lab.names[name]]),
					),
				),
				heading(2, lab.engine),
				lab.fallback,
				...lab.demos.map(([title, hint]) => blocks(heading(3, title), hint)),
				`**${motion.tokensHeading}**`,
				table(
					[motion.name, motion.value, motion.use],
					motionTokenRows(locale).map(({ name, value, usage }) => [code(variable(name)), code(value), usage]),
				),
				`**${motion.recipesHeading}**`,
				...recipes.map((recipe) => {
					const [title, description, fallback] = motion.r[recipe];
					return blocks(
						heading(2, title),
						description,
						recipeSpecs[recipe].map(code).join(" "),
						`**${motion.reducedLabel}** · ${fallback}`,
					);
				}),
			);
		}
		case "logo":
			return blocks(
				...logoGroups(copy).map(({ title, files }) =>
					blocks(heading(2, title), files.map((file) => item(file, `/design/logo/${file}`)).join("\n")),
				),
			);
		case "mascots":
			return blocks(
				item(mascotMotionCopy[locale].title, markdownPath(mascotMotionPath, locale)),
				...mascots.map((mascot) => {
					const agent = AGENT_ROLE_TO_SLUG[mascot.id as keyof typeof AGENT_ROLE_TO_SLUG];
					return blocks(
						heading(2, squadmateCharacterName(agent, locale)),
						mascot.namedAfter,
						item("WebP (640 px)", `/design/${mascot.files.portraitWeb["640"]}`),
						table(
							[copy.mascotPalette, copy.value],
							Object.entries(mascot.palette).map(([name, value]) => [code(name), code(value)]),
						),
					);
				}),
				`**${copy.mascotStates}**`,
				mascotStates(locale),
			);
	}
}
