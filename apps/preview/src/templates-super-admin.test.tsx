// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { sampleStores } from "../../../templates/super-admin/data";
import {
	healthOf,
	lastSeen,
	matchesStore,
	mostCommon,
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

test("a refused restart stays visible across refreshes until the server recovers", async () => {
	const store = byId("harbor-grill");
	const { rerender } = render(<SuperAdmin stores={[store]} onRestartServer={() => Promise.reject(new Error("no"))} />);
	fireEvent.click(screen.getByRole("button", { name: "Fix: Harbor Grill" }));
	fireEvent.click(screen.getByRole("button", { name: "Restart squad server" }));
	await act(async () => {});
	rerender(<SuperAdmin stores={[structuredClone(store)]} />);
	const failure = "The restart did not work. Nothing changed. Try again.";
	expect(screen.getAllByText(failure)).toHaveLength(2);
	rerender(
		<SuperAdmin stores={[{ ...store, servers: { ...store.servers, squad: { state: "running", uptime: 99 } } }]} />,
	);
	expect(screen.queryByText(failure)).toBeNull();
});

test.each([
	["saffron-house", "Saffron House", "This store costs more than its plan pays"],
	["casa-verde", "Casa Verde", "The trial ends in 2 days"],
])("a restart at %s reveals the remaining problem", async (id, name, warning) => {
	const store = byId(id);
	render(
		<SuperAdmin stores={[{ ...store, servers: { ...store.servers, squad: { state: "stopped", uptime: 95 } } }]} />,
	);
	fireEvent.click(screen.getByRole("button", { name: `Fix: ${name}` }));
	fireEvent.click(screen.getByRole("button", { name: "Restart squad server" }));
	expect(await screen.findByRole("group", { name: warning })).toBeTruthy();
	expect(screen.getByText("The squad server is running.")).toBeTruthy();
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
	expect(
		await screen.findByText("The owner view of Harbor Grill did not open. Nothing changed. Try again."),
	).toBeTruthy();
	expect(screen.queryByRole("region", { name: "Viewing as owner" })).toBeNull();
});

test.each(["See cost: Saffron House", "Access log", "Squad images"])(
	"a late refusal names the requested store after navigating to %s",
	async (destination) => {
		let refuse = () => {};
		const request = new Promise<void>((_, reject) => {
			refuse = () => reject(new Error("no"));
		});
		const views = [{ id: "images", label: "Squad images", content: <p>Image registry</p> }];
		const { rerender } = render(<SuperAdmin views={views} onOpenAsOwner={() => request} />);
		fireEvent.click(screen.getByRole("button", { name: "View as owner: Harbor Grill" }));
		fireEvent.click(screen.getByRole("button", { name: destination }));
		if (destination === "Squad images") rerender(<SuperAdmin views={views} view="images" />);
		await act(async () => refuse());
		expect(screen.getByText("The owner view of Harbor Grill did not open. Nothing changed. Try again.")).toBeTruthy();
	},
);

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

test.each(["leave", "expiry"])("local history keeps the opening time after %s", async (end) => {
	vi.useFakeTimers();
	const { rerender } = render(<SuperAdmin stores={sampleStores} now="2026-12-22T14:20Z" />);
	const bar = await openOwnerView();
	rerender(<SuperAdmin stores={sampleStores} now="2026-12-22T15:20Z" />);
	if (end === "expiry") {
		await act(() => vi.advanceTimersByTimeAsync(HOUR));
		fireEvent.click(screen.getByRole("button", { name: "العربية" }));
		expect(
			within(screen.getByRole("main")).getByText("انتهت الساعة، وانتهى استعراض مشويات المرفأ كمالك."),
		).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "English" }));
	} else {
		fireEvent.click(within(bar).getByRole("button", { name: "Leave" }));
		await act(async () => {});
	}
	expect(screen.getByRole("cell", { name: /14:20/ })).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Access log" }));
	expect(screen.getByRole("cell", { name: /14:20/ })).toBeTruthy();
});

test("an offline squad reports waiting orders only when the queue has orders", async () => {
	const store = byId("harbor-grill");
	const { rerender } = render(<SuperAdmin stores={[{ ...store, waitingOrders: 0 }]} />);
	await openOwnerView();
	expect(screen.getByText("Your squad is offline.")).toBeTruthy();
	rerender(<SuperAdmin stores={[store]} />);
	expect(screen.getByText("Your squad is offline. Orders are waiting.")).toBeTruthy();
});

test.each([true, false])("expiry ends the visit with an unanswered leave (manual: %s)", async (manual) => {
	vi.useFakeTimers();
	const onLeave = vi.fn(() => new Promise<void>(() => {}));
	render(<SuperAdmin stores={sampleStores} onLeave={onLeave} />);
	const bar = await openOwnerView();
	if (manual) fireEvent.click(within(bar).getByRole("button", { name: "Leave" }));
	await act(() => vi.advanceTimersByTimeAsync(HOUR));
	expect(screen.queryByRole("region", { name: "Viewing as owner" })).toBeNull();
	expect(screen.getByText("60 min")).toBeTruthy();
	expect(screen.getAllByText("Your hour ended. You left the owner view of Harbor Grill.").length).toBeGreaterThan(0);
	expect(onLeave).toHaveBeenCalledTimes(1);
});

test("a pending leave blocks changes and returns to Stores if the store disappears", async () => {
	let resolve = () => {};
	const leave = new Promise<void>((done) => {
		resolve = done;
	});
	const { rerender } = render(<SuperAdmin stores={sampleStores} onLeave={() => leave} />);
	const bar = await openOwnerView();
	fireEvent.click(within(bar).getByRole("button", { name: "Leave" }));
	fireEvent.click(within(bar).getByRole("button", { name: "Allow changes" }));
	expect(screen.queryByRole("dialog", { hidden: true })).toBeNull();
	rerender(<SuperAdmin stores={[]} />);
	expect(bar.isConnected).toBe(true);
	await act(async () => resolve());
	expect(screen.getByText("No stores yet")).toBeTruthy();
	expect(within(screen.getByRole("main")).getByText("You left the owner view of Harbor Grill.")).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Access log" }));
	expect(screen.getByText("View only")).toBeTruthy();
});

test("expiry uses the last known store and a refresh cannot reopen the visit", async () => {
	vi.useFakeTimers();
	const onLeave = vi.fn();
	const { rerender } = render(<SuperAdmin stores={sampleStores} onLeave={onLeave} />);
	const bar = await openOwnerView();
	rerender(<SuperAdmin stores={[{ ...byId("harbor-grill"), name: "Harbor Cafe" }]} onLeave={onLeave} />);
	rerender(<SuperAdmin stores={[]} onLeave={onLeave} />);
	expect(bar.textContent).toContain("Harbor Cafe");
	await act(() => vi.advanceTimersByTimeAsync(HOUR));
	expect(onLeave).toHaveBeenCalledTimes(1);
	expect(
		within(screen.getByRole("main")).getByText("Your hour ended. You left the owner view of Harbor Cafe."),
	).toBeTruthy();
	rerender(<SuperAdmin stores={sampleStores} onLeave={onLeave} />);
	expect(screen.getByRole("searchbox")).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Access log" }));
	expect(screen.getByText("60 min")).toBeTruthy();
});

test("an empty host log stays empty in store history and the access log", async () => {
	render(<SuperAdmin visits={[]} />);
	const bar = await openOwnerView();
	fireEvent.click(within(bar).getByRole("button", { name: "Leave" }));
	await act(async () => {});
	expect(screen.getByText("You left the owner view of Harbor Grill.")).toBeTruthy();
	expect(screen.getByText("Nobody has opened this store")).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Access log" }));
	expect(screen.getByText("No visits yet")).toBeTruthy();
});

test("the host can supply the visit before leave resolves", async () => {
	let resolve = () => {};
	const leave = new Promise<void>((done) => {
		resolve = done;
	});
	const { rerender } = render(<SuperAdmin visits={[]} onLeave={() => leave} />);
	const bar = await openOwnerView();
	fireEvent.click(within(bar).getByRole("button", { name: "Leave" }));
	rerender(
		<SuperAdmin
			visits={[
				{
					id: "host",
					admin: "Moe Ghashim",
					storeId: "harbor-grill",
					at: "2026-12-22T14:20Z",
					mode: "view",
					seconds: 120,
				},
			]}
		/>,
	);
	await act(async () => resolve());
	expect(screen.getByText("2 min")).toBeTruthy();
	expect(screen.getAllByText("View only")).toHaveLength(1);
});

test("pending changes keep the dialog open and show a refusal in place", async () => {
	let refuse = () => {};
	const request = new Promise<void>((_, reject) => {
		refuse = () => reject(new Error("no"));
	});
	const allow = vi.fn(() => request);
	render(<SuperAdmin onAllowChanges={allow} />);
	const bar = await openOwnerView();
	fireEvent.click(within(bar).getByRole("button", { name: "Allow changes" }));
	const dialog = await screen.findByRole("dialog", { hidden: true });
	const input = within(dialog).getByRole("textbox", { hidden: true });
	fireEvent.change(input, { target: { value: "Fix a price" } });
	fireEvent.click(within(dialog).getByRole("button", { name: "Allow changes", hidden: true }));
	const cancel = within(dialog).getByRole("button", { name: "Cancel", hidden: true });
	expect(input).toHaveProperty("readOnly", true);
	expect(cancel).toHaveProperty("disabled", true);
	fireEvent.click(cancel);
	fireEvent.keyDown(input, { key: "Escape" });
	fireEvent.click(document.querySelector(".ts-dialog__backdrop")!);
	fireEvent.submit(input.closest("form")!);
	expect(allow).toHaveBeenCalledTimes(1);
	await act(async () => refuse());
	expect(screen.getByText("Changes could not be turned on. You are still viewing only.")).toBeTruthy();
	expect(input).toHaveProperty("readOnly", false);
	expect(cancel).toHaveProperty("disabled", false);
});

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

test("error columns use the highest count and the latest instant across offsets", () => {
	const early = { id: "one", where: "checkout", what: "Alpha", count: 2, lastSeen: "2026-12-22T14:00+03:00" };
	const late = { ...early, id: "two", what: "Zulu", count: 34, lastSeen: "2026-12-22T12:00Z" };
	const store = { ...byId("harbor-grill"), errors: [early, late] };
	const other = { ...byId("saffron-house"), errors: [{ ...early, what: "Beta", lastSeen: "2026-12-22T13:30+01:00" }] };
	expect(mostCommon(store)?.what).toBe("Zulu");
	expect(lastSeen(store)).toBe(Date.parse("2026-12-22T12:00Z"));
	expect(sortStores([store, other], "errors", { key: "common", direction: "asc" }, "en")[0]).toBe(other);
	expect(sortStores([store, other], "errors", { key: "last", direction: "desc" }, "en")[0]).toBe(other);
});

test.each(["asc", "desc"] as const)("missing table values stay last when sorting %s", (direction) => {
	const paused = byId("marrow-rye");
	const empty = { ...paused, sales: { ...paused.sales, daily: [] } };
	const populated = byId("harbor-grill");
	for (const [view, key] of [
		["overview", "servers"],
		["servers", "web"],
		["servers", "squad"],
		["servers", "db"],
		["servers", "uptime"],
		["errors", "common"],
		["errors", "last"],
		["sales", "avg"],
		["sales", "days"],
	] as const) {
		expect(sortStores([empty, populated], view, { key, direction }, "en").at(-1)).toBe(empty);
	}
	const running = byId("olive-thyme");
	const sorted = sortStores([empty, populated, running], "servers", { key: "squad", direction }, "en");
	expect(sorted[0]).toBe(direction === "asc" ? populated : running);
});

test("a host restart is already busy", () => {
	const store = byId("harbor-grill");
	const restart = vi.fn();
	render(
		<SuperAdmin
			stores={[{ ...store, servers: { ...store.servers, squad: { ...store.servers.squad, state: "restarting" } } }]}
			onRestartServer={restart}
		/>,
	);
	expect(screen.getByText(/The squad server is restarting/)).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Open store: Harbor Grill" }));
	const busy = screen.getByRole("button", { name: "Restarting" });
	expect(busy.getAttribute("aria-busy")).toBe("true");
	fireEvent.click(busy);
	expect(restart).not.toHaveBeenCalled();
});

test("only the final restart picks up waiting orders", async () => {
	const store = byId("harbor-grill");
	render(
		<SuperAdmin
			stores={[{ ...store, servers: { ...store.servers, web: { ...store.servers.web, state: "stopped" } } }]}
		/>,
	);
	fireEvent.click(screen.getByRole("button", { name: "Fix: Harbor Grill" }));
	fireEvent.click(screen.getByRole("button", { name: "Restart website server" }));
	await screen.findByRole("button", { name: "Restart squad server" });
	expect(screen.getByText(/6 orders are waiting/)).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Restart squad server" }));
	expect(await screen.findByText("The squad server is running. 6 orders were picked up.")).toBeTruthy();
});

test("the 14-day column includes sales from the previous month", () => {
	const store = byId("harbor-grill");
	const sales = { ...store.sales, month: 0, daily: [...Array<number>(12).fill(0), 25, 0] };
	render(<SuperAdmin stores={[{ ...store, sales }]} now="2027-01-01T12:00Z" />);
	fireEvent.click(screen.getByRole("radio", { name: "Sales" }));
	expect(screen.getByRole("img", { name: "$25 in the last 14 days" })).toBeTruthy();
});

test("a trial without revenue shows the cost period instead of a percentage", () => {
	render(<SuperAdmin stores={[byId("casa-verde")]} />);
	expect(screen.getByText("This month")).toBeTruthy();
	expect(screen.queryByText(/% of plan revenue/)).toBeNull();
});

test("Needs you and the store banner omit unknown stoppage times", () => {
	const store = byId("harbor-grill");
	render(
		<SuperAdmin stores={[{ ...store, servers: { ...store.servers, squad: { state: "stopped", uptime: 95 } } }]} />,
	);
	expect(screen.getByText("The squad server is stopped. 6 orders are waiting.")).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Fix: Harbor Grill" }));
	expect(screen.getByText("The squad server is stopped.")).toBeTruthy();
});
