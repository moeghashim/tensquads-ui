// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Dashboard } from "../../../templates/dashboard/Dashboard";

vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
afterEach(cleanup);

test.each([
	["en", "Revenue, last 14 days", "Revenue"],
	["ar", "الإيرادات في آخر أسبوعين", "الإيرادات"],
] as const)("dashboard labels only the sample as two weeks in %s", (locale, sample, revenue) => {
	const { rerender } = render(<Dashboard locale={locale} />);
	expect(screen.getByRole("heading", { name: sample })).toBeTruthy();
	expect(screen.getByRole("region", { name: sample })).toBeTruthy();
	const points = Array.from({ length: 7 }, (_, i) => ({ date: `2026-10-${10 + i}`, value: 100 }));
	rerender(<Dashboard locale={locale} points={points} />);
	expect(screen.getByRole("heading", { level: 2, name: revenue })).toBeTruthy();
	expect(screen.getByRole("region", { name: revenue })).toBeTruthy();
});
