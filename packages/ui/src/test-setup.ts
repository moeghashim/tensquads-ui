import "@testing-library/jest-dom/vitest";
import { afterAll, vi } from "vitest";

// Vitest removes jsdom after the last hook. React work that is still queued then runs without `window` and fails the
// run. Give every queued turn of the event loop its chance to run first.
afterAll(async () => {
	vi.useRealTimers();
	while (process.getActiveResourcesInfo().includes("Immediate")) {
		await new Promise((resolve) => setImmediate(resolve));
	}
});
