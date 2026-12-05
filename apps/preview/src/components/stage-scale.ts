export const NATURAL_STAGE_WIDTH = 1280;
export const NATURAL_STAGE_HEIGHT = 900;
export const STAGE_PHONE_THRESHOLD = 560;

export type StageScaleResult = {
	scale: number;
	frameWidth: number | null;
	frameHeight: number;
	scaledHeight: number;
	scaled: boolean;
};

export function computeStageScale(availableWidth: number): StageScaleResult {
	if (!Number.isFinite(availableWidth) || availableWidth <= 0 || availableWidth < STAGE_PHONE_THRESHOLD) {
		return {
			scale: 1,
			frameWidth: null,
			frameHeight: NATURAL_STAGE_HEIGHT,
			scaledHeight: NATURAL_STAGE_HEIGHT,
			scaled: false,
		};
	}

	if (availableWidth >= NATURAL_STAGE_WIDTH) {
		return {
			scale: 1,
			frameWidth: Math.round(availableWidth),
			frameHeight: NATURAL_STAGE_HEIGHT,
			scaledHeight: NATURAL_STAGE_HEIGHT,
			scaled: false,
		};
	}

	const scale = availableWidth / NATURAL_STAGE_WIDTH;
	return {
		scale,
		frameWidth: NATURAL_STAGE_WIDTH,
		frameHeight: NATURAL_STAGE_HEIGHT,
		scaledHeight: Math.ceil(NATURAL_STAGE_HEIGHT * scale),
		scaled: true,
	};
}
