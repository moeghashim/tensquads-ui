"use client";

import {
	createTimelineController,
	type TimelineOrientation,
	type TimelineStatus,
	Timeline as UiTimeline,
	TimelineConnector as UiTimelineConnector,
	TimelineDescription as UiTimelineDescription,
	TimelineItem as UiTimelineItem,
	TimelineMarker as UiTimelineMarker,
	TimelineTime as UiTimelineTime,
	TimelineTitle as UiTimelineTitle,
} from "@ui-sdk/react/timeline";
import type { ComponentProps } from "react";

export type TimelineTone = "default" | "success" | "info" | "warning" | "danger";
export type { TimelineOrientation, TimelineStatus };
export { createTimelineController };

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

export type TimelineProps = ComponentProps<typeof UiTimeline>;

export function Timeline({ className, ...props }: TimelineProps) {
	return <UiTimeline {...props} className={classes(className, "ts-timeline")} />;
}

export type TimelineItemProps = ComponentProps<typeof UiTimelineItem> & {
	tone?: TimelineTone;
};

export function TimelineItem({ tone = "default", className, ...props }: TimelineItemProps) {
	return (
		<UiTimelineItem
			{...props}
			data-tone={tone}
			className={classes(className, `ts-timeline__item ts-timeline__item--${tone}`)}
		/>
	);
}

export type TimelineMarkerProps = ComponentProps<typeof UiTimelineMarker>;

export function TimelineMarker({ className, ...props }: TimelineMarkerProps) {
	return <UiTimelineMarker {...props} className={classes(className, "ts-timeline__marker")} />;
}

export type TimelineConnectorProps = ComponentProps<typeof UiTimelineConnector>;

export function TimelineConnector({ className, ...props }: TimelineConnectorProps) {
	return <UiTimelineConnector {...props} className={classes(className, "ts-timeline__connector")} />;
}

export type TimelineTitleProps = ComponentProps<typeof UiTimelineTitle>;

export function TimelineTitle({ className, ...props }: TimelineTitleProps) {
	return <UiTimelineTitle {...props} className={classes(className, "ts-timeline__title")} />;
}

export type TimelineTimeProps = ComponentProps<typeof UiTimelineTime>;

export function TimelineTime({ className, ...props }: TimelineTimeProps) {
	return <UiTimelineTime {...props} className={classes(className, "ts-timeline__time")} />;
}

export type TimelineDescriptionProps = ComponentProps<typeof UiTimelineDescription>;

export function TimelineDescription({ className, ...props }: TimelineDescriptionProps) {
	return <UiTimelineDescription {...props} className={classes(className, "ts-timeline__description")} />;
}
