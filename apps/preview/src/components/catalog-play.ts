import { type RefObject, useEffect, useState } from "react";

/** Long enough for a preview's own motion to run once, then it returns to rest. */
const PLAY_MS = 1800;

let stopCurrent: (() => void) | undefined;

/**
 * Tells a card preview that it is active. A mouse or pen that enters the card, or keyboard focus
 * on it, plays once. Only one card plays at a time. Touch and reduced motion never play.
 * The card is the closest `[data-play-card]` ancestor; without one, the preview never plays.
 */
export function useCardPlay(stage: RefObject<HTMLElement | null>) {
	const [playing, setPlaying] = useState(false);

	useEffect(() => {
		const card = stage.current?.closest<HTMLElement>("[data-play-card]");
		if (!card) return;
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let timer: number | undefined;
		const stop = () => {
			window.clearTimeout(timer);
			reducedMotion.removeEventListener("change", stop);
			if (stopCurrent === stop) stopCurrent = undefined;
			setPlaying(false);
		};
		const start = () => {
			if (reducedMotion.matches) return;
			stopCurrent?.();
			stopCurrent = stop;
			reducedMotion.addEventListener("change", stop);
			setPlaying(true);
			timer = window.setTimeout(stop, PLAY_MS);
		};
		const enter = (event: PointerEvent) => {
			if (event.pointerType !== "touch") start();
		};
		const focus = () => {
			if (card.matches(":focus-visible")) start();
		};
		card.addEventListener("pointerenter", enter);
		card.addEventListener("pointerleave", stop);
		card.addEventListener("focus", focus);
		card.addEventListener("blur", stop);
		return () => {
			card.removeEventListener("pointerenter", enter);
			card.removeEventListener("pointerleave", stop);
			card.removeEventListener("focus", focus);
			card.removeEventListener("blur", stop);
			stop();
		};
	}, [stage]);

	return playing;
}
