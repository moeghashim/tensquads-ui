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

export function computeStageScale(
	availableWidth: number,
	options?: {
		naturalWidth?: number;
		naturalHeight?: number;
		phoneThreshold?: number;
	},
): StageScaleResult {
	const naturalWidth = options?.naturalWidth ?? NATURAL_STAGE_WIDTH;
	const naturalHeight = options?.naturalHeight ?? NATURAL_STAGE_HEIGHT;
	const phoneThreshold = options?.phoneThreshold ?? STAGE_PHONE_THRESHOLD;

	if (!Number.isFinite(availableWidth) || availableWidth <= 0 || availableWidth < phoneThreshold) {
		return {
			scale: 1,
			frameWidth: null,
			frameHeight: naturalHeight,
			scaledHeight: naturalHeight,
			scaled: false,
		};
	}

	if (availableWidth >= naturalWidth) {
		return {
			scale: 1,
			frameWidth: Math.round(availableWidth),
			frameHeight: naturalHeight,
			scaledHeight: naturalHeight,
			scaled: false,
		};
	}

	const scale = availableWidth / naturalWidth;
	return {
		scale,
		frameWidth: naturalWidth,
		frameHeight: naturalHeight,
		scaledHeight: Math.ceil(naturalHeight * scale),
		scaled: true,
	};
}
