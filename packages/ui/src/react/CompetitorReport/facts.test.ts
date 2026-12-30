import { describe, expect, it } from "vitest";
import { closedTimes, gridGap, gridHours } from "./facts.js";

const span = (start: number, end: number) => [{ start, end }];

describe("closedTimes", () => {
	it("finds the time in which all are closed, over midnight", () => {
		expect(closedTimes([span(12, 1), span(11.5, 0), span(23.5, 0.5)])).toEqual([{ start: 60, length: 10.5 * 60 }]);
		expect(closedTimes([span(8, 20)])).toEqual([{ start: 20 * 60, length: 12 * 60 }]);
	});

	it("has no closed time when one place is open all day", () => {
		expect(closedTimes([span(0, 24), span(12, 14)])).toEqual([]);
		expect(closedTimes([span(9, 9)])).toEqual([]);
		expect(closedTimes([span(0, 12), span(12, 0)])).toEqual([]);
	});

	it("keeps the two spans of a place apart", () => {
		expect(closedTimes([[...span(7, 11), ...span(17, 23)], span(9, 11)])).toEqual([
			{ start: 11 * 60, length: 6 * 60 },
			{ start: 23 * 60, length: 8 * 60 },
		]);
	});

	it("is closed all day when no place opens", () => {
		expect(closedTimes([[], []])).toEqual([{ start: 0, length: 24 * 60 }]);
	});
});

describe("gridHours and gridGap", () => {
	it("leaves out most of the long closed time and keeps two hours of it", () => {
		expect(gridHours([span(11.5, 1), span(12, 0)])).toEqual({ startHour: 11, endHour: 3 });
		expect(gridGap(closedTimes([span(11.5, 1), span(12, 0)]))).toEqual({ start: 1, end: 11 });
	});

	it("shows the whole day without a long closed time", () => {
		expect(gridHours([span(0, 24)])).toEqual({ startHour: 6, endHour: 6 });
		expect(gridHours([[]])).toEqual({ startHour: 6, endHour: 6 });
		expect(gridHours([span(5, 3)])).toEqual({ startHour: 6, endHour: 6 });
	});

	it("marks only whole hours", () => {
		expect(gridGap([{ start: 30, length: 30 }])).toBeUndefined();
		expect(gridGap([{ start: 30, length: 90 }])).toEqual({ start: 1, end: 2 });
		expect(gridGap([{ start: 22 * 60, length: 2 * 60 }])).toEqual({ start: 22, end: 0 });
		expect(gridGap([{ start: 0, length: 24 * 60 }])).toEqual({ start: 0, end: 24 });
		expect(gridGap([])).toBeUndefined();
	});
});
