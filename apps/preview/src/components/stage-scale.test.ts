import { describe, expect, it } from "vitest";
import { computeStageScale, NATURAL_STAGE_HEIGHT, NATURAL_STAGE_WIDTH } from "./stage-scale";

describe("computeStageScale", () => {
	it("scales a 1280px desktop frame down to fit a 1440px-layout main stage", () => {
		const result = computeStageScale(840);
		expect(result.scaled).toBe(true);
		expect(result.frameWidth).toBe(NATURAL_STAGE_WIDTH);
		expect(result.frameHeight).toBe(NATURAL_STAGE_HEIGHT);
		expect(result.scale).toBeCloseTo(840 / 1280, 5);
		expect(result.scaledHeight).toBe(Math.ceil(900 * (840 / 1280)));
	});

	it("scales down to fit a 1024px-layout main stage", () => {
		const result = computeStageScale(680);
		expect(result.scaled).toBe(true);
		expect(result.frameWidth).toBe(1280);
		expect(result.scale).toBeCloseTo(680 / 1280, 5);
		expect(result.scaledHeight).toBe(Math.ceil(900 * (680 / 1280)));
	});

	it("keeps a 1280px frame at scale 1 on stages wider than 1280px without stretching", () => {
		const result = computeStageScale(1352);
		expect(result.scaled).toBe(false);
		expect(result.scale).toBe(1);
		expect(result.frameWidth).toBe(NATURAL_STAGE_WIDTH);
		expect(result.frameHeight).toBe(NATURAL_STAGE_HEIGHT);
		expect(result.scaledHeight).toBe(NATURAL_STAGE_HEIGHT);
	});

	it("scales a 1280px desktop frame down on narrow phone-width stages without a phone fallback", () => {
		const result = computeStageScale(334);
		expect(result.scaled).toBe(true);
		expect(result.frameWidth).toBe(NATURAL_STAGE_WIDTH);
		expect(result.frameHeight).toBe(NATURAL_STAGE_HEIGHT);
		expect(result.scale).toBeCloseTo(334 / 1280, 5);
		expect(result.scaledHeight).toBe(Math.ceil(900 * (334 / 1280)));
	});

	it("handles zero and non-finite widths safely", () => {
		expect(computeStageScale(0)).toEqual({
			scale: 1,
			frameWidth: NATURAL_STAGE_WIDTH,
			frameHeight: NATURAL_STAGE_HEIGHT,
			scaledHeight: NATURAL_STAGE_HEIGHT,
			scaled: false,
		});
		expect(computeStageScale(Number.NaN).scaled).toBe(false);
		expect(computeStageScale(-100).scaled).toBe(false);
	});
});
