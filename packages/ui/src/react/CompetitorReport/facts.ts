// What the page computes from the facts. It writes nothing that these functions cannot carry.
import type { HoursSpan } from "../HoursGrid/HoursGrid.js";

const DAY = 24 * 60;

/** A time of the day in minutes. `length` can pass midnight. */
export type Closed = { start: number; length: number };

const minutes = (hour: number) => Math.round(hour * 60);

/** A span that ends where it starts, or runs from 0 to 24, is open all day. */
export function isAllDay(span: HoursSpan): boolean {
	return minutes(span.end) % DAY === minutes(span.start) % DAY;
}

/** The times in which no one of these places is open, in order of their start. A time can pass midnight. */
export function closedTimes(hours: readonly (readonly HoursSpan[])[]): Closed[] {
	const open = new Array<boolean>(DAY).fill(false);
	for (const span of hours.flat()) {
		const start = minutes(span.start) % DAY;
		const end = minutes(span.end) % DAY;
		const length = isAllDay(span) ? DAY : (end - start + DAY) % DAY;
		for (let step = 0; step < length; step += 1) open[(start + step) % DAY] = true;
	}
	const first = open.indexOf(true);
	if (first < 0) return [{ start: 0, length: DAY }];
	const closed: Closed[] = [];
	// The walk starts at an open minute, so that a run over midnight stays one run.
	for (let step = 1; step <= DAY; step += 1) {
		const minute = (first + step) % DAY;
		if (open[minute]) continue;
		const last = closed.at(-1);
		if (last && (last.start + last.length) % DAY === minute) last.length += 1;
		else closed.push({ start: minute, length: 1 });
	}
	return closed.sort((a, b) => a.start - b.start);
}

const longest = (closed: readonly Closed[]) =>
	closed.reduce<Closed | undefined>((best, item) => (!best || item.length > best.length ? item : best), undefined);

/**
 * The hours that the grid shows. It leaves out most of a long closed time and keeps two hours of it, so that the
 * reader sees the gap. Without such a time it shows the whole day.
 */
export function gridHours(hours: readonly (readonly HoursSpan[])[]): { startHour: number; endHour: number } {
	const gap = longest(closedTimes(hours));
	if (!gap || gap.length < 4 * 60 || gap.length === DAY) return { startHour: 6, endHour: 6 };
	return {
		startHour: Math.floor((gap.start + gap.length) / 60) % 24,
		endHour: (Math.ceil(gap.start / 60) + 2) % 24,
	};
}

/** The whole hours of the longest closed time, for the marked columns of the grid. */
export function gridGap(closed: readonly Closed[]): { start: number; end: number } | undefined {
	const gap = longest(closed);
	if (!gap) return;
	if (gap.length === DAY) return { start: 0, end: 24 };
	const start = Math.ceil(gap.start / 60);
	const end = Math.floor((gap.start + gap.length) / 60);
	return end > start ? { start: start % 24, end: end % 24 } : undefined;
}
