import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import {
	Timeline,
	TimelineConnector,
	TimelineDescription,
	TimelineItem,
	TimelineMarker,
	TimelineTime,
	TimelineTitle,
} from "./Timeline.js";
import "./Timeline.openui.js";

afterEach(cleanup);

describe("Timeline", () => {
	it("renders events with tones, timestamps, and roving keyboard navigation", () => {
		render(
			<Timeline aria-label="Run timeline">
				<TimelineItem value="a" tone="success" status="complete">
					<TimelineMarker />
					<TimelineConnector />
					<TimelineTitle>Payment verified</TimelineTitle>
					<TimelineTime dateTime="2026-12-01T09:42:04">09:42:04</TimelineTime>
					<TimelineDescription>Mada 4421 captured</TimelineDescription>
				</TimelineItem>
				<TimelineItem value="b" tone="warning" status="current">
					<TimelineMarker />
					<TimelineConnector />
					<TimelineTitle>Courier API retry</TimelineTitle>
					<TimelineTime dateTime="2026-12-01T09:42:14">09:42:14</TimelineTime>
					<TimelineDescription>Retried after 2 s</TimelineDescription>
				</TimelineItem>
				<TimelineItem value="c" tone="danger" status="upcoming">
					<TimelineMarker />
					<TimelineConnector />
					<TimelineTitle>Stock lock</TimelineTitle>
					<TimelineTime dateTime="2026-12-01T09:42:20">09:42:20</TimelineTime>
				</TimelineItem>
			</Timeline>,
		);

		const list = screen.getByRole("list", { name: "Run timeline" });
		expect(list).toBeInTheDocument();
		const items = screen.getAllByRole("listitem");
		expect(items).toHaveLength(3);
		expect(items[0]).toHaveAttribute("data-tone", "success");
		expect(items[1]).toHaveAttribute("aria-current", "step");
		expect(items[1]).toHaveAttribute("tabindex", "0");

		items[1]!.focus();
		expect(items[1]).toHaveFocus();
		fireEvent.keyDown(items[1]!, { key: "ArrowDown" });
		expect(items[2]).toHaveFocus();
		fireEvent.keyDown(items[2]!, { key: "Home" });
		expect(items[0]).toHaveFocus();
	});

	it("renders OpenUI Timeline in English and Arabic", () => {
		const en = render(
			<TensquadsRenderer
				stream={
					'root = Timeline("Run timeline", [{id: "invoked", title: "Run invoked", time: "09:42:01", dateTime: "2026-12-01T09:42:01", description: "Pisa via Moe", tone: "default", status: "complete"}], "vertical")'
				}
				locale="en"
			/>,
		);
		expect(en.getByRole("list", { name: "Run timeline" })).toBeInTheDocument();
		expect(en.getByText("Run invoked")).toBeInTheDocument();
		en.unmount();

		const ar = render(
			<TensquadsRenderer
				stream={
					'root = Timeline("الخط الزمني", [{id: "invoked", title: "بدء المهمة", time: "٠٩:٤٢:٠١", dateTime: "2026-12-01T09:42:01", description: "بيزا عبر مو", tone: "default", status: "complete"}], "vertical")'
				}
				locale="ar"
			/>,
		);
		expect(ar.getByRole("list", { name: "الخط الزمني" })).toBeInTheDocument();
		expect(ar.getByText("بدء المهمة")).toBeInTheDocument();
	});
});
