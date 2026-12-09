"use client";

import { createRatingController, Rating as UiRating, RatingItem as UiRatingItem } from "@ui-sdk/react/rating";
import type { ComponentProps } from "react";

export type RatingProps = ComponentProps<typeof UiRating>;
export type RatingItemProps = ComponentProps<typeof UiRatingItem>;

export { createRatingController };

const STAR_PATH = "M8 1.5l2 4.1 4.5.7-3.3 3.2.8 4.5L8 11.9 4 14l.8-4.5-3.3-3.2 4.5-.7z";

export function Rating({ children, ...props }: RatingProps) {
	return (
		<UiRating {...props} className={joinClassName("ts-rating", props.className)}>
			{children !== undefined ? children : <RatingItem />}
		</UiRating>
	);
}

export function RatingItem({ children, ...props }: RatingItemProps) {
	return (
		<UiRatingItem {...props} className={joinClassName("ts-rating__item", props.className)}>
			{children !== undefined
				? children
				: ({ fill }) => (
						<span className="ts-rating__star" aria-hidden="true">
							<svg
								aria-hidden="true"
								viewBox="0 0 16 16"
								fill={fill >= 1 ? "currentColor" : "none"}
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinejoin="round"
							>
								<path d={STAR_PATH} />
							</svg>
							{fill > 0 && fill < 1 && (
								<svg
									aria-hidden="true"
									className="ts-rating__star-fill"
									viewBox="0 0 16 16"
									fill="currentColor"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinejoin="round"
								>
									<path d={STAR_PATH} />
								</svg>
							)}
						</span>
					)}
		</UiRatingItem>
	);
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
