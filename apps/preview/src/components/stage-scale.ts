export const NATURAL_STAGE_WIDTH = 1280;
export const NATURAL_STAGE_HEIGHT = 900;

export type StageScaleResult = {
	scale: number;
	frameWidth: number;
	frameHeight: number;
	scaledHeight: number;
	scaled: boolean;
};

export function computeStageScale(availableWidth: number): StageScaleResult {
	if (!Number.isFinite(availableWidth) || availableWidth <= 0) {
		return {
			scale: 1,
			frameWidth: NATURAL_STAGE_WIDTH,
			frameHeight: NATURAL_STAGE_HEIGHT,
			scaledHeight: NATURAL_STAGE_HEIGHT,
			scaled: false,
		};
	}

	const scale = Math.min(1, availableWidth / NATURAL_STAGE_WIDTH);
	return {
		scale,
		frameWidth: NATURAL_STAGE_WIDTH,
		frameHeight: NATURAL_STAGE_HEIGHT,
		scaledHeight: Math.ceil(NATURAL_STAGE_HEIGHT * scale),
		scaled: scale < 1,
	};
}
