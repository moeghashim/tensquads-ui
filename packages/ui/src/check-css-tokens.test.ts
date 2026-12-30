import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { findDirectionSelectors, findDirRules, findRawColors } from "../../../scripts/check-css-tokens.mjs";

describe("CSS color token check", () => {
	it.each(["#fff", "rgb(1 2 3)", "hsl(10 20% 30%)", "oklch(50% 0.2 30)", "red"])("rejects raw color %s", (color) => {
		expect(findRawColors(`.sample { color: ${color}; }`)).toHaveLength(1);
	});

	it("allows color tokens and CSS-wide keywords", () => {
		expect(
			findRawColors(`
				.sample {
					color: var(--ts-brand-color);
					background-color: var(--ts-red-500);
					border-color: transparent;
					outline-color: currentColor;
					box-shadow: 0 0 0 1px var(--ts-ring);
					fill: inherit;
					stroke: initial;
					background: revert;
					color: unset;
					border-color: revert-layer;
				}
			`),
		).toEqual([]);
	});

	it("still checks raw colors used as variable fallbacks", () => {
		expect(findRawColors(".sample { color: var(--ts-color, red); }")).toHaveLength(1);
	});
});

describe("CSS direction selector check", () => {
	it.each([
		'[dir="rtl"] .sample',
		"[dir=rtl] > .sample",
		"html[dir='rtl'] .sample",
		'@layer tensquads { [dir="rtl"]\n.sample',
		".sample { [dir] &",
		":dir(rtl) .sample",
		":dir(ltr)>.sample",
		"html:dir(rtl) .sample",
		".parent:dir(ltr) .sample",
		".parent:dir(rtl):hover > .sample::before",
		".other, [data-slot]:dir(ltr)+.sample",
		".parent:dir(rtl).active ~ .sample",
		":where(.parent:dir(rtl), :is(.other, .third)) .sample",
		":is(.parent:dir(ltr) .sample, .other)",
		":is(:dir(rtl), .other) .sample",
		":where(.other, :dir(ltr)) > .sample",
		":is(:dir(rtl) .sample, .other)",
	])("rejects %s", (selector) => {
		expect(findDirectionSelectors(`${selector} { translate: 0; }`)).toHaveLength(1);
	});

	it("allows :dir(), logical properties, other attributes and comments", () => {
		expect(
			findDirectionSelectors(`
				/* [dir="rtl"] .sample {} */
				.sample:dir(rtl) { margin-inline-start: 0; }
				html .sample:dir(rtl), .parent > .sample:dir(ltr)::after { translate: 0; }
				.sample:dir(rtl):is(.parent .child, .other) { translate: 0; }
				.parent .sample:dir(ltr)::before, .sample:is(:dir(rtl)) { translate: 0; }
				:where(.sample:dir(rtl), .other:dir(ltr)) { translate: 0; }
				[data-dir="rtl"] .sample, [data-activation-direction] .sample { translate: 0; }
			`),
		).toEqual([]);
	});
});

describe("style :dir() check", () => {
	const directionFile = resolve(import.meta.dirname, "styles/direction.css");

	it("rejects a chart mirror even in direction.css", () => {
		const css = ".ts-line-chart__lines:dir(rtl) { transform: scaleX(-1); }";
		expect(findDirRules(css, directionFile)).toEqual([".ts-line-chart__lines:dir(rtl)"]);
	});

	it.each([':where([dir="auto" i]):dir(ltr)', '@scope ([dir="auto" i]:dir(rtl))'])(
		"limits %s to direction properties in direction.css",
		(selector) => {
			const rule = (body: string) =>
				selector.startsWith("@scope") ? `${selector} { :scope { ${body} } }` : `${selector} { ${body} }`;
			for (const check of [findDirRules, findDirectionSelectors]) {
				expect(check(rule("--ts-dir: 1;"), directionFile)).toEqual([]);
				expect(check(rule("--ts-dir: 1;"))).toEqual([selector]);
				expect(check(rule("--ts-dir: 1; transform: scaleX(-1);"), directionFile)).toEqual([selector]);
			}
		},
	);

	it.each([
		".sample:dir(rtl)",
		".sample:hover:dir( ltr )::after",
		":where(.sample:dir(rtl))",
		".sample:not(:DIR(ltr))",
		"@layer tensquads { .sample:dir(rtl)",
	])("rejects %s", (selector) => {
		expect(findDirRules(`${selector} { transform: scaleX(-1); }`)).toHaveLength(1);
	});

	it("allows the direction values, logical properties and comments", () => {
		expect(
			findDirRules(`
				/* .sample:dir(rtl) {} */
				.sample { transform: var(--ts-mirror, none); margin-inline-start: 0; }
				.other { translate: calc(1px * var(--ts-dir, 1)) 0; }
			`),
		).toEqual([]);
	});
});
