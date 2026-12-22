import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

type RunOptions = Parameters<AxeBuilder["options"]>[0];

/** The axe rule that reports a frame that the scan could not read. */
const FRAME_RULE = "frame-tested";

function fastOptions(options: RunOptions): RunOptions {
	const { runOnly } = options;
	return {
		...options,
		resultTypes: ["violations"],
		// Keeps the rule in a scan that selects tags.
		rules: { ...options.rules, [FRAME_RULE]: { enabled: true } },
		// A list of rules wins over `rules`, so it must name the rule itself.
		...(typeof runOnly === "object" && !Array.isArray(runOnly) && runOnly.type === "rule"
			? { runOnly: { type: "rule", values: [...new Set([...[runOnly.values].flat(), FRAME_RULE])] } }
			: {}),
	};
}

/**
 * Runs `axe.run` in the page and asks only for violations (PLAN.md D80). In this mode the package
 * ignores a frame that it cannot inject, so `analyze()` fails when axe could not read a frame.
 */
class FastAxeBuilder extends AxeBuilder {
	constructor(page: Page) {
		super({ page });
		this.setLegacyMode().options({});
	}

	override options(options: RunOptions) {
		return super.options(fastOptions(options));
	}

	override withRules(rules: string | string[]) {
		return super.withRules([...new Set([...[rules].flat(), FRAME_RULE])]);
	}

	override async analyze() {
		const results = await super.analyze();
		const unread = results.incomplete.find(({ id }) => id === FRAME_RULE);
		if (unread) {
			// With `resultTypes`, axe names only the first node here.
			const first = unread.nodes.map(({ target }) => target.join(" ")).join(", ");
			throw new Error(`Axe could not read a frame, first: ${first}`);
		}
		return results;
	}
}

/**
 * The only way to make an axe scan in `e2e/`. `defaultMode` gives the package's own mode, which
 * `e2e/axe.spec.ts` compares with the fast one.
 */
export function axeBuilder(page: Page, { defaultMode = false } = {}): AxeBuilder {
	return defaultMode ? new AxeBuilder({ page }) : new FastAxeBuilder(page);
}
