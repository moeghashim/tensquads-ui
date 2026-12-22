// The parts of a stage handoff that are pictures: the old contents of the "Now" card, the card edge
// that moves with the lists, and the curve of the two portraits. Nothing here changes the layout.

type FrozenTime = { index: number; name: string; time: number };

export type NowSnapshot = {
	ghost: HTMLElement;
	/** Height of the card as the owner sees it, also when its edge is still moving. */
	height: number;
	times: FrozenTime[];
};

const PICTURE = "data-handoff-picture";
const SHELL = "data-handoff-shell";

const animationName = (animation: Animation) => (animation as CSSAnimation).animationName ?? "";

function visibleHeight(card: HTMLElement): number {
	const shell = card.querySelector<HTMLElement>(":scope > .ts-build-status__shell");
	const values = shell
		? /^inset\(([^)]*?)(?: round |\))/.exec(getComputedStyle(shell).clipPath)?.[1]?.split(" ")
		: null;
	// The computed value is a shorthand: with fewer than three values, the bottom repeats the top.
	const bottom = Number.parseFloat(values?.[2] ?? values?.[0] ?? "");
	return shell && Number.isFinite(bottom) ? shell.offsetHeight - bottom : card.offsetHeight;
}

/** Copies the card before React changes it. The copy is inert, hidden from assistive technology and has no ids of its own. */
export function snapshotNow(card: HTMLElement): NowSnapshot {
	const height = visibleHeight(card);
	const incoming =
		card.querySelector<HTMLElement>(":scope > .ts-build-status__scene") ??
		card.querySelector<HTMLElement>(":scope > .ts-build-status__bar");
	const opacity = incoming ? getComputedStyle(incoming).opacity : "";
	const previous = card.querySelector<HTMLElement>(":scope > .ts-build-status__ghost");
	const previousOpacity = previous ? getComputedStyle(previous).opacity : "";
	const carry = previous && opacity && Number(opacity) <= 0.5 && Number(previousOpacity) > 0;
	const source = carry ? previous : card;
	const elements = Array.from(source.querySelectorAll("*"));
	const times: FrozenTime[] = [];
	for (const animation of source.getAnimations?.({ subtree: true }) ?? []) {
		const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
		const name = animationName(animation);
		if (!target || !name || typeof animation.currentTime !== "number") continue;
		times.push({ index: elements.indexOf(target), name, time: animation.currentTime });
	}

	const ghost = source.cloneNode(true) as HTMLElement;
	// Marked by index before anything is removed, so that the frozen times find their elements.
	for (const [index, element] of Array.from(ghost.querySelectorAll("*")).entries()) {
		element.setAttribute("data-handoff-index", String(index));
	}
	if (carry) {
		ghost.style.setProperty("--ts-build-status-ghost-from", previousOpacity);
		return { ghost, height, times };
	}
	for (const element of ghost.querySelectorAll(`[${PICTURE}], iframe, video, audio, script`)) element.remove();

	const ids = new Map<string, string>();
	for (const element of ghost.querySelectorAll("[id]")) {
		ids.set(element.id, `${element.id}-handoff`);
		element.id = `${element.id}-handoff`;
	}
	for (const element of [ghost, ...ghost.querySelectorAll("*")]) {
		for (const { name, value } of Array.from(element.attributes)) {
			const next = value
				.replace(/url\((["']?)#([^"')]+)\1\)/g, (match, _quote: string, id: string) =>
					ids.has(id) ? `url(#${ids.get(id)})` : match,
				)
				.replace(/^#(.+)$/, (match, id: string) => (ids.has(id) ? `#${ids.get(id)}` : match));
			if (next !== value) element.setAttribute(name, next);
		}
		for (const name of ["data-ts-layout-key", "data-testid", "name", "for", "role", "aria-live", "aria-labelledby"]) {
			element.removeAttribute(name);
		}
		// The panel's own parts are styled by class, so their slots can go and host queries find one of each.
		if (element.getAttribute("data-slot")?.startsWith("build-status")) element.removeAttribute("data-slot");
	}
	const mate = ghost.querySelector<HTMLElement>(".ts-build-status__now-mate");
	if (mate) mate.style.visibility = "hidden";

	ghost.className = "ts-build-status__ghost";
	ghost.removeAttribute("data-state");
	ghost.removeAttribute("style");
	ghost.setAttribute(PICTURE, "");
	ghost.setAttribute("aria-hidden", "true");
	ghost.inert = true;
	ghost.style.inlineSize = `${card.offsetWidth}px`;
	// Mid-handoff the card shows less than its height; the copy must not reach past that edge.
	ghost.style.blockSize = `${height}px`;
	if (opacity && opacity !== "1") ghost.style.setProperty("--ts-build-status-ghost-from", opacity);

	return { ghost, height, times };
}

/** A clone starts its CSS animations again. Put each one where the original was, and hold it there. */
function freeze(ghost: HTMLElement, times: readonly FrozenTime[]) {
	for (const animation of ghost.getAnimations?.({ subtree: true }) ?? []) {
		const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
		if (!target || target === ghost) continue;
		const index = Number(target.getAttribute("data-handoff-index"));
		const known = times.find((entry) => entry.index === index && entry.name === animationName(animation));
		if (known) animation.currentTime = known.time;
		else if (animation.effect?.getTiming().iterations !== Infinity) {
			animation.finish();
			continue;
		}
		animation.pause();
	}
}

type Motion = { duration: number; easing: string | undefined };

function springMotion(scope: HTMLElement): Motion {
	const style = getComputedStyle(scope);
	const time = style.getPropertyValue("--ts-duration-spring-smooth").trim();
	return {
		duration: Number.parseFloat(time) * (time.endsWith("ms") ? 1 : 1000) || 0,
		easing: style.getPropertyValue("--ts-spring-smooth").trim() || undefined,
	};
}

function part(name: string): HTMLElement {
	const element = document.createElement("span");
	element.className = `ts-build-status__${name}`;
	element.setAttribute(PICTURE, "");
	element.setAttribute("aria-hidden", "true");
	return element;
}

/**
 * Draws the card edge from its old place to its new one. The card already has its new size, so the
 * background and border are a picture that is clipped, with a rounded bottom that moves. The edge
 * uses the duration and curve of the rows under it, so no gap or overlap can open between them.
 */
function moveEdge(card: HTMLElement, from: number, motion: Motion): { parts: HTMLElement[]; animations: Animation[] } {
	const to = card.offsetHeight;
	if (Math.abs(from - to) < 0.5 || typeof card.animate !== "function") return { parts: [], animations: [] };
	const radius = Number.parseFloat(getComputedStyle(card).borderEndStartRadius) || 0;
	const tallest = Math.max(from, to);
	const clipped = Array.from(card.children).filter(
		(child): child is HTMLElement => child instanceof HTMLElement && !child.matches(".ts-build-status__now-head"),
	);
	const bottoms = clipped.map((child) => child.offsetTop + child.offsetHeight + 1);

	const shell = part("shell");
	shell.style.blockSize = `${tallest}px`;
	const cap = part("cap");
	cap.style.insetBlockStart = `${to - radius - 1}px`;
	card.append(shell, cap);
	card.setAttribute(SHELL, "");

	const inset = (bottom: number, round = "") => `inset(0px 0px ${bottom}px 0px${round})`;
	const options = { ...motion, fill: "both" as const };
	const animations = [
		shell.animate(
			{ clipPath: [inset(tallest - from, ` round ${radius}px`), inset(tallest - to, ` round ${radius}px`)] },
			options,
		),
		cap.animate({ translate: [`0px ${from - to}px`, "0px 0px"] }, options),
		...clipped.map((child, index) => {
			const bottom = bottoms[index] ?? 0;
			return child.animate({ clipPath: [inset(bottom - from), inset(bottom - to)] }, options);
		}),
	];
	return { parts: [shell, cap], animations };
}

/** Bends a travelling portrait to the inline end, so that the two portraits pass beside each other. */
function bend(element: HTMLElement, distance: number, motion: Motion): Animation | undefined {
	if (typeof element.animate !== "function") return;
	return element.animate(
		[0, 0.75, 1, 0.75, 0].map((share) => ({ translate: `${share * distance}px 0px` })),
		motion,
	);
}

/** The leaving portrait takes the wide way; the two centres stay more than one portrait apart. */
const LEAVING_BEND = 48;
const ARRIVING_BEND = 8;

/** Adds the pictures of one handoff after React committed it. Returns a function that removes them. */
export function playPictures(
	scope: HTMLElement,
	snapshot: NowSnapshot | undefined,
	mates: { leaving: string; arriving: string },
	reduced: boolean,
): () => void {
	const card = scope.querySelector<HTMLElement>('[data-slot="build-status-now"]');
	const parts: HTMLElement[] = [];
	const animations: Animation[] = [];
	if (card && snapshot) {
		const { ghost, times, height } = snapshot;
		card.append(ghost);
		freeze(ghost, times);
		ghost.addEventListener("animationend", (event) => {
			if (event.target === ghost) ghost.remove();
		});
		parts.push(ghost);
		const overflow = ghost.offsetHeight - card.offsetHeight;
		ghost.style.clipPath = overflow > 0 ? `inset(0 0 ${overflow}px)` : "";
		if (!reduced) {
			const edge = moveEdge(card, height, springMotion(scope));
			parts.push(...edge.parts);
			animations.push(...edge.animations);
		}
	}
	if (!reduced) {
		const sign = getComputedStyle(scope).direction === "rtl" ? -1 : 1;
		const motion = springMotion(scope);
		for (const [key, distance] of [
			[mates.leaving, LEAVING_BEND],
			[mates.arriving, ARRIVING_BEND],
		] as const) {
			const mate = Array.from(scope.querySelectorAll<HTMLElement>("[data-ts-layout-key]")).find(
				(element) => element.dataset.tsLayoutKey === key,
			);
			const animation = mate ? bend(mate, sign * distance, motion) : undefined;
			if (animation) animations.push(animation);
		}
	}
	return () => {
		for (const animation of animations) animation.cancel();
		for (const element of parts) element.remove();
		card?.removeAttribute(SHELL);
	};
}
