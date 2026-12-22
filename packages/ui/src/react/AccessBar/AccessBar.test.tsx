import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccessBar, type AccessBarProps } from "./AccessBar.js";

const props: AccessBarProps = {
	store: "Harbor Grill",
	owner: "Daniel Reyes",
	mode: "view",
	endsAt: 0,
	onRequestChanges: () => {},
	onLeave: () => {},
};

const start = new Date("2026-12-22T12:00:00Z").getTime();
const advance = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

beforeEach(() => {
	vi.useFakeTimers();
	vi.setSystemTime(start);
});
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe("AccessBar", () => {
	it("shows the store, the owner, the mode, the time left and the workspace", () => {
		render(
			<AccessBar {...props} endsAt={new Date(start + 3_599_000)}>
				<p>Workspace</p>
			</AccessBar>,
		);
		const bar = screen.getByRole("region", { name: "Viewing as owner" });
		expect(bar).toHaveTextContent("Viewing Harbor Grill as its owner, Daniel Reyes");
		expect(bar).toHaveTextContent("View only");
		expect(bar).toHaveTextContent("Ends in 59:59");
		expect(screen.getByText("Workspace")).toBeInTheDocument();
	});

	it("says that changes are on and hides Allow changes", () => {
		render(<AccessBar {...props} mode="edit" endsAt={start + 7_200_000} />);
		expect(screen.getByRole("region")).toHaveTextContent("Changes are on");
		expect(screen.getByRole("region")).toHaveTextContent("Ends in 2:00:00");
		expect(screen.queryByRole("button", { name: "Allow changes" })).not.toBeInTheDocument();
	});

	it("uses Arabic words, digits and direction", () => {
		const { container } = render(<AccessBar {...props} locale="ar" endsAt={start + 65_000} />);
		expect(screen.getByRole("status")).toBeEmptyDOMElement();
		expect(container.firstElementChild).toHaveAttribute("dir", "rtl");
		expect(screen.getByRole("region", { name: "الاستعراض كمالك" })).toHaveTextContent("١:٠٥");
		expect(screen.getByRole("button", { name: "السماح بالتعديل" })).toBeInTheDocument();
	});

	it("renders no time on the server", () => {
		const html = renderToString(<AccessBar {...props} endsAt={start + 60_000} />);
		expect(html).toContain("–:––");
		expect(html).not.toContain("1:00");
	});

	it("announces a change of mode once", () => {
		const view = render(<AccessBar {...props} endsAt={start + 3_600_000} />);
		const status = screen.getByRole("status");
		expect(status).toBeEmptyDOMElement();
		view.rerender(<AccessBar {...props} mode="edit" endsAt={start + 3_600_000} />);
		expect(status).toHaveTextContent("Changes are on");
		view.rerender(<AccessBar {...props} mode="view" endsAt={start + 3_600_000} />);
		expect(status).toHaveTextContent("View only");
	});

	it("announces exact thresholds on mount and when the end changes", () => {
		const view = render(<AccessBar {...props} endsAt={start + 300_000} />);
		const status = screen.getByRole("status");
		expect(status).toHaveTextContent("Your visit ends in 5 minutes");
		view.rerender(<AccessBar {...props} endsAt={new Date(start + 60_000)} />);
		expect(status).toHaveTextContent("Your visit ends in 1 minute");
	});

	it("announces five minutes and one minute, and expires once", () => {
		const onExpire = vi.fn();
		const view = render(<AccessBar {...props} endsAt={start + 302_000} onExpire={onExpire} />);
		const status = screen.getByRole("status");
		advance(1);
		expect(status).toBeEmptyDOMElement();
		advance(1);
		expect(status).toHaveTextContent("Your visit ends in 5 minutes");
		advance(239);
		expect(status).toHaveTextContent("Your visit ends in 5 minutes");
		advance(1);
		expect(status).toHaveTextContent("Your visit ends in 1 minute");
		advance(90);
		view.rerender(<AccessBar {...props} endsAt={start + 302_000} onExpire={() => onExpire()} />);
		expect(onExpire).toHaveBeenCalledTimes(1);
		expect(screen.getByRole("region")).toHaveTextContent("Ends in 0:00");
	});

	it("announces the same warning again after a longer visit", () => {
		const view = render(<AccessBar {...props} endsAt={start + 301_000} />);
		const status = screen.getByRole("status");
		advance(1);
		expect(status).toHaveTextContent("Your visit ends in 5 minutes");
		// Now is one second after the start, so this end is 301 seconds away.
		view.rerender(<AccessBar {...props} endsAt={start + 302_000} />);
		expect(status).toBeEmptyDOMElement();
		advance(1);
		expect(status).toHaveTextContent("Your visit ends in 5 minutes");
	});

	it("keeps the change of mode when the end changes with it", () => {
		const view = render(<AccessBar {...props} endsAt={start + 3_600_000} />);
		view.rerender(<AccessBar {...props} mode="edit" endsAt={start + 7_200_000} />);
		expect(screen.getByRole("status")).toHaveTextContent("Changes are on");
	});

	it("stops its timer on unmount", () => {
		const onExpire = vi.fn();
		const view = render(<AccessBar {...props} endsAt={start + 5000} onExpire={onExpire} />);
		view.unmount();
		advance(10);
		expect(onExpire).not.toHaveBeenCalled();
	});

	it("calls the host, and keeps focus in the bar when Allow changes leaves", () => {
		const onLeave = vi.fn();
		const onRequestChanges = vi.fn();
		const view = render(
			<AccessBar {...props} endsAt={start + 60_000} onLeave={onLeave} onRequestChanges={onRequestChanges} />,
		);
		fireEvent.click(screen.getByRole("button", { name: "Leave" }));
		const allow = screen.getByRole("button", { name: "Allow changes" });
		allow.focus();
		fireEvent.click(allow);
		expect(onLeave).toHaveBeenCalledTimes(1);
		expect(onRequestChanges).toHaveBeenCalledTimes(1);
		view.rerender(<AccessBar {...props} mode="edit" endsAt={start + 60_000} />);
		expect(screen.getByText("Harbor Grill").closest("p")).toHaveFocus();
	});

	it("keeps its actions away from a page agent", async () => {
		vi.useRealTimers();
		const onLeave = vi.fn();
		const onRequestChanges = vi.fn();
		render(
			<AccessBar {...props} endsAt={Date.now() + 60_000} onLeave={onLeave} onRequestChanges={onRequestChanges}>
				<p>Workspace</p>
			</AccessBar>,
		);
		const agent = createAgent();
		expect(JSON.stringify(agent.snapshot())).not.toMatch(/Allow changes|Leave/);
		for (const ref of ["Allow changes", "Leave"]) {
			const result = await agent.act({ steps: [{ ref, action: "press" }] });
			expect(result.ok).toBe(false);
		}
		expect(onLeave).not.toHaveBeenCalled();
		expect(onRequestChanges).not.toHaveBeenCalled();
	});
});
