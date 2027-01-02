// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ownerHomeData } from "../../../templates/owner-home/data";
import { OwnerHome } from "../../../templates/owner-home/OwnerHome";

vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
afterEach(cleanup);

test("a new business starts with its own queue and pending decision", async () => {
	const { rerender } = render(<OwnerHome />);
	fireEvent.click(screen.getByRole("button", { name: "Approve" }));
	expect(await screen.findByText("Send the flour order")).toBeTruthy();
	rerender(<OwnerHome data={structuredClone(ownerHomeData)} locale="ar" />);
	expect(document.documentElement.lang).toBe("ar");
	expect(document.documentElement.dir).toBe("rtl");
	expect(screen.getByText("إرسال طلب الدقيق")).toBeTruthy();

	const data = structuredClone(ownerHomeData);
	data.en.id = "kettle";
	data.ar.id = "kettle";
	data.en.decision.amount = 130.02;
	data.en.decision.limit = 65.01;
	data.en.title = "North Kettle";
	data.en.stats[0] = { label: "Sales", value: 900, format: "money", change: 0, foot: "vs yesterday" };
	data.en.stats[1] = { label: "Cups", value: 512, format: "number", change: -0.04, foot: "vs yesterday" };
	data.en.tasks[1] = { id: "tea", agent: "rio", title: "Print the tea list", state: "queued" };
	rerender(<OwnerHome data={data} />);
	expect(document.documentElement.lang).toBe("en");
	expect(document.documentElement.dir).toBe("ltr");
	expect(screen.queryByText("Send the flour order")).toBeNull();
	expect(screen.getByText("$130.02")).toBeTruthy();
	expect(screen.getByText("Your limit $65.01")).toBeTruthy();
	expect(screen.getByRole("button", { name: "Approve" }).hasAttribute("disabled")).toBe(false);
	expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("North Kettle");
	expect(screen.getByText("Print the tea list")).toBeTruthy();
	expect(screen.getByText("0%").classList.contains("ts-stat-tile__delta--neutral")).toBe(true);
	expect(screen.getByText("-4%")).toBeTruthy();
});

test("the document and tasks follow the initial language and button", () => {
	render(<OwnerHome locale="ar" />);
	expect(document.documentElement.lang).toBe("ar");
	expect(document.documentElement.dir).toBe("rtl");
	expect(document.querySelector(".owner-home__chart .ts-card__subtitle")?.textContent).toContain("\u2066US$\u2069");
	fireEvent.click(screen.getByRole("button", { name: "English" }));
	expect(document.documentElement.lang).toBe("en");
	expect(document.documentElement.dir).toBe("ltr");
	expect(screen.getByText("Pack the morning orders")).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "العربية" }));
	expect(document.documentElement.dir).toBe("rtl");
	expect(screen.getByText("تجهيز طلبات الصباح")).toBeTruthy();
	expect(screen.queryByText("Pack the morning orders")).toBeNull();
});

test("approval adds the order to the queue and a decline adds nothing", async () => {
	render(<OwnerHome />);
	fireEvent.click(screen.getByRole("button", { name: "Approve" }));
	expect(await screen.findByText("Send the flour order")).toBeTruthy();
	cleanup();
	render(<OwnerHome />);
	fireEvent.click(screen.getByRole("button", { name: "Decline" }));
	expect(await screen.findByText("Petra: declined. Nothing is ordered.")).toBeTruthy();
	expect(screen.queryByText("Send the flour order")).toBeNull();
});

test("a request becomes a task, keeps the existing ones and is said once", async () => {
	const data = structuredClone(ownerHomeData);
	data.en.tasks[1] = { id: "ask-5", agent: "rio", title: "Print menus", state: "queued" };
	data.en.decision.task.id = "ask-5-";
	render(<OwnerHome data={data} />);
	expect(screen.queryByRole("button", { name: "Ask Petra" })).toBeNull();
	const field = screen.getByRole("textbox", { name: "Ask Petra" });
	fireEvent.input(field, { target: { value: "Check stock" } });
	fireEvent.keyDown(field, { key: "Enter" });
	expect(screen.getByText("Added to Petra's queue: Check stock").closest('[role="status"]')).toBeTruthy();
	fireEvent.click(screen.getByRole("button", { name: "Approve" }));
	expect(await screen.findByText("Send the flour order")).toBeTruthy();
	expect(screen.getByText("Check stock")).toBeTruthy();
	expect(screen.getByText("Print menus")).toBeTruthy();
});
