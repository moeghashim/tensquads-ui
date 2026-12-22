// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { sampleStores } from "../../../templates/super-admin/data";
import {
	healthOf,
	matchesStore,
	needingStores,
	nextSort,
	sortStores,
	totalsOf,
	viewSort,
} from "../../../templates/super-admin/derive";
import { SuperAdmin } from "../../../templates/super-admin/SuperAdmin";

vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const byId = (id: string) => sampleStores.find((store) => store.id === id)!;

test("every total comes from the list of stores", () => {
	expect(totalsOf(sampleStores)).toMatchObject({
		salesTotal: 1_303_330,
		planRevenue: 1294,
		payingStores: 6,
		cost: 606.3,
		costByCategory: { models: 377.4, servers: 147.9, messages: 57.1, search: 23.9 },
		serversTotal: 24,
		serversRunning: 23,
		errors: 47,
		storesWithErrors: 4,
	});
	expect(totalsOf([])).toMatchObject({ salesTotal: 0, serversTotal: 0, errors: 0 });
});

test("each store has one health word, and the worst needs the admin first", () => {
	expect(sampleStores.map((store) => healthOf(store).key)).toEqual([
		"healthy",
		"stopped",
		"over",
		"healthy",
		"healthy",
		"healthy",
		"ends",
		"trial",
		"paused",
	]);
	expect(needingStores(sampleStores).map((store) => store.id)).toEqual([
		"harbor-grill",
		"saffron-house",
		"casa-verde",
	]);
	// A stopped server is worse than a cost over the plan, and a paused store has no servers to stop.
	const saffron = byId("saffron-house");
	const stopped = { ...saffron, servers: { ...saffron.servers, db: { state: "stopped" as const, uptime: 1 } } };
	expect(healthOf(stopped).key).toBe("stopped");
	expect(healthOf(byId("marrow-rye")).key).toBe("paused");
});

test("sort and search", () => {
	const names = (sort = viewSort.overview) => sortStores(sampleStores, "overview", sort, "en").map((s) => s.id);
	expect(names().slice(0, 4)).toEqual(["harbor-grill", "saffron-house", "casa-verde", "olive-thyme"]);
	expect(names({ key: "total", direction: "desc" })[0]).toBe("olive-thyme");
	expect(nextSort(viewSort.overview, "health")).toEqual({ key: "health", direction: "desc" });
	expect(nextSort(viewSort.overview, "total")).toEqual({ key: "total", direction: "desc" });
	expect(nextSort(viewSort.overview, "name")).toEqual({ key: "name", direction: "asc" });
	const kinds = { en: "Restaurant", ar: "مطعم" };
	expect(matchesStore(byId("harbor-grill"), " BOSTON ", kinds)).toBe(true);
	expect(matchesStore(byId("harbor-grill"), "دانيال", kinds)).toBe(true);
	expect(matchesStore(byId("harbor-grill"), "austin", kinds)).toBe(false);
});

test("a refused restart says so and changes nothing", async () => {
	render(<SuperAdmin onRestartServer={() => Promise.reject(new Error("no"))} />);
	fireEvent.click(screen.getByRole("button", { name: "Fix: Harbor Grill" }));
	fireEvent.click(screen.getByRole("button", { name: "Restart squad server" }));
	expect((await screen.findAllByText("The restart did not work. Nothing changed. Try again.")).length).toBeGreaterThan(
		0,
	);
	expect(screen.getByRole("button", { name: "Restart squad server" })).toBeTruthy();
	expect(screen.getByRole("button", { name: /^Stores\s*3$/ })).toBeTruthy();
});

test("a restart that runs shows its busy state, and new data from the host replaces it", async () => {
	let done = () => {};
	const restart = vi.fn(
		() =>
			new Promise<void>((resolve) => {
				done = resolve;
			}),
	);
	const { rerender } = render(<SuperAdmin onRestartServer={restart} />);
	fireEvent.click(screen.getByRole("button", { name: "Fix: Harbor Grill" }));
	fireEvent.click(screen.getByRole("button", { name: "Restart squad server" }));
	const busy = screen.getByRole("button", { name: "Restarting" });
	expect(busy.getAttribute("aria-busy")).toBe("true");
	fireEvent.click(busy);
	expect(restart).toHaveBeenCalledTimes(1);
	expect(restart).toHaveBeenCalledWith("harbor-grill", "squad");
	done();
	expect(await screen.findByText("Restarted at 14:20.")).toBeTruthy();
	rerender(<SuperAdmin onRestartServer={restart} stores={structuredClone(sampleStores)} />);
	expect(screen.getByRole("button", { name: "Restart squad server" })).toBeTruthy();
});

test("a refused owner view does not open", async () => {
	render(<SuperAdmin onOpenAsOwner={() => Promise.reject(new Error("no"))} />);
	fireEvent.click(screen.getByRole("button", { name: "View as owner: Harbor Grill" }));
	expect(await screen.findByText("The owner view did not open. Nothing changed. Try again.")).toBeTruthy();
	expect(screen.queryByRole("region", { name: "Viewing as owner" })).toBeNull();
});

test("refused changes and a refused leave keep the view as it was", async () => {
	render(
		<SuperAdmin
			onAllowChanges={() => Promise.reject(new Error("no"))}
			onLeave={() => Promise.reject(new Error("no"))}
		/>,
	);
	fireEvent.click(screen.getByRole("button", { name: "View as owner: Harbor Grill" }));
	const bar = await screen.findByRole("region", { name: "Viewing as owner" });
	fireEvent.click(within(bar).getByRole("button", { name: "Allow changes" }));
	const dialog = await screen.findByRole("dialog", { hidden: true });
	fireEvent.change(within(dialog).getByRole("textbox", { hidden: true }), { target: { value: "Fix a price" } });
	fireEvent.click(within(dialog).getByRole("button", { name: "Allow changes", hidden: true }));
	expect(await screen.findByText("Changes could not be turned on. You are still viewing only.")).toBeTruthy();
	expect(bar.textContent).toContain("View only");
	fireEvent.click(within(dialog).getByRole("button", { name: "Cancel", hidden: true }));
	fireEvent.click(within(bar).getByRole("button", { name: "Leave" }));
	expect(await screen.findByText("You could not leave the owner view. Try again.")).toBeTruthy();
});

test("one failed card does not hide the others, and the page has loading and empty states", () => {
	const retry = vi.fn();
	const { rerender } = render(<SuperAdmin cards={{ cost: "failed" }} onRetry={retry} />);
	expect(screen.getByText("This did not load")).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Try again" }));
	expect(retry).toHaveBeenCalled();
	expect(screen.getByRole("table")).toBeTruthy();

	rerender(<SuperAdmin status="loading" />);
	expect(screen.getAllByRole("status", { name: "Loading" }).length).toBeGreaterThan(2);
	expect(screen.queryByRole("table")).toBeNull();

	rerender(<SuperAdmin stores={[]} />);
	expect(screen.getByText("No stores yet")).toBeTruthy();
	expect(screen.getByText("Every store is running well")).toBeTruthy();
});

test("a host with its own stores does not see the sample visits", () => {
	const { rerender } = render(<SuperAdmin />);
	fireEvent.click(screen.getByRole("button", { name: "Access log" }));
	expect(screen.getByRole("table")).toBeTruthy();
	rerender(<SuperAdmin stores={structuredClone(sampleStores)} />);
	expect(screen.queryByRole("table")).toBeNull();
	expect(screen.queryByText("Priya Shah")).toBeNull();
});

const HOUR = 3_600_000;
const openOwnerView = async () => {
	fireEvent.click(screen.getByRole("button", { name: "View as owner: Harbor Grill" }));
	await act(async () => {});
	return screen.getByRole("region", { name: "Viewing as owner" });
};

test("a leave that is refused after the hour ends the visit", async () => {
	vi.useFakeTimers();
	let refuse = () => {};
	const onLeave = () =>
		new Promise<void>((_, reject) => {
			refuse = () => reject(new Error("no"));
		});
	render(<SuperAdmin onLeave={onLeave} />);
	const bar = await openOwnerView();
	fireEvent.click(within(bar).getByRole("button", { name: "Leave" }));
	await act(() => vi.advanceTimersByTimeAsync(HOUR));
	await act(async () => refuse());
	expect(screen.queryByRole("region", { name: "Viewing as owner" })).toBeNull();
});

test("a late answer for changes does not change the next visit", async () => {
	vi.useFakeTimers();
	let allow = () => {};
	const onAllowChanges = () =>
		new Promise<void>((resolve) => {
			allow = resolve;
		});
	render(<SuperAdmin onAllowChanges={onAllowChanges} />);
	const first = await openOwnerView();
	fireEvent.click(within(first).getByRole("button", { name: "Allow changes" }));
	await act(async () => {});
	const dialog = screen.getByRole("dialog", { hidden: true });
	fireEvent.change(within(dialog).getByRole("textbox", { hidden: true }), { target: { value: "Fix a price" } });
	fireEvent.click(within(dialog).getByRole("button", { name: "Allow changes", hidden: true }));
	await act(() => vi.advanceTimersByTimeAsync(HOUR));
	fireEvent.click(screen.getByRole("button", { name: "Stores", hidden: true }));
	await act(() => vi.advanceTimersByTimeAsync(1000));
	fireEvent.click(screen.getByRole("button", { name: "View as owner: Harbor Grill", hidden: true }));
	await act(async () => {});
	await act(async () => allow());
	const next = screen.getByRole("region", { name: "Viewing as owner", hidden: true });
	expect(next.textContent).toContain("View only");
});

test("the language stays with the state of the list", () => {
	render(<SuperAdmin />);
	fireEvent.change(screen.getByRole("searchbox"), { target: { value: "boston" } });
	fireEvent.click(screen.getByRole("button", { name: "العربية" }));
	expect(document.documentElement.dir).toBe("rtl");
	expect(screen.getByRole("searchbox")).toHaveProperty("value", "boston");
	expect(screen.getByRole("button", { name: "استعرض كمالك: مشويات المرفأ" })).toBeTruthy();
});
