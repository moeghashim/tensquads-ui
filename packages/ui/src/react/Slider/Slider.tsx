import {
	createSliderController,
	Slider as UiSlider,
	SliderControl as UiSliderControl,
	SliderIndicator as UiSliderIndicator,
	SliderThumb as UiSliderThumb,
	SliderTrack as UiSliderTrack,
	SliderValue as UiSliderValue,
} from "@ui-sdk/react/slider";
import type { ComponentProps } from "react";

export type SliderProps<Value extends number | number[] = number | number[]> = ComponentProps<typeof UiSlider<Value>>;
export type SliderControlProps = ComponentProps<typeof UiSliderControl>;
export type SliderTrackProps = ComponentProps<typeof UiSliderTrack>;
export type SliderIndicatorProps = ComponentProps<typeof UiSliderIndicator>;
export type SliderThumbProps = ComponentProps<typeof UiSliderThumb>;
export type SliderValueProps = ComponentProps<typeof UiSliderValue>;

export { createSliderController };

export const Slider = UiSlider;
export const SliderControl = UiSliderControl;
export const SliderTrack = UiSliderTrack;
export const SliderIndicator = UiSliderIndicator;
export const SliderThumb = UiSliderThumb;
export const SliderValue = UiSliderValue;
