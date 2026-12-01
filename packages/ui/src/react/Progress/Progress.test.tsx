import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "./Progress.js";
import "./Progress.openui.js";

afterEach(cleanup);

describe("Progress", () => {
	it("renders determinate progress with role, label, and formatted value", () => {
		render(<Progress value={60} label="Prepare express dispatch" />);
		const bar = screen.getByRole("progressbar", { name: "Prepare express dispatch" });
		expect(bar).toHaveAttribute("aria-valuenow", "60");
		expect(bar).toHaveAttribute("aria-valuemin", "0");
		expect(bar).toHaveAttribute("aria-valuemax", "100");
		expect(bar).toHaveAttribute("data-progressing");
		expect(document.querySelector('[data-slot="progress-value"]')).toHaveTextContent("60%");
	});

	it("renders complete, danger, and indeterminate states", () => {
		const { rerender } = render(<Progress value={100} tone="success" label="Done" />);
		const bar = screen.getByRole("progressbar", { name: "Done" });
		expect(bar).toHaveAttribute("data-complete");
		expect(bar).toHaveAttribute("data-tone", "success");

		rerender(<Progress value={null} tone="danger" label="Syncing" />);
		expect(screen.getByRole("progressbar", { name: "Syncing" })).toHaveAttribute("data-indeterminate");
		expect(screen.getByRole("progressbar", { name: "Syncing" })).not.toHaveAttribute("aria-valuenow");
	});

	it("supports UI SDK compound parts and Arabic digits", () => {
		render(
			<Progress value={40} locale="ar">
				<ProgressLabel>تجهيز الشحن</ProgressLabel>
				<ProgressValue />
				<ProgressTrack>
					<ProgressIndicator />
				</ProgressTrack>
			</Progress>,
		);
		expect(screen.getByRole("progressbar", { name: "تجهيز الشحن" })).toBeInTheDocument();
		expect(document.querySelector('[data-slot="progress-value"]')).toHaveTextContent("٤٠٪");
	});

	it("renders OpenUI Progress in English and Arabic", () => {
		const en = render(
			<TensquadsRenderer
				stream={'root = Progress("Prepare express dispatch", 60, 0, 100, "default")'}
				locale="en"
			/>,
		);
		expect(en.getByRole("progressbar", { name: "Prepare express dispatch" })).toHaveAttribute("aria-valuenow", "60");
		en.unmount();

		const ar = render(
			<TensquadsRenderer stream={'root = Progress("تجهيز الشحن السريع", 60, 0, 100, "default")'} locale="ar" />,
		);
		expect(ar.getByRole("progressbar", { name: "تجهيز الشحن السريع" })).toHaveAttribute("aria-valuenow", "60");
		expect(ar.container.querySelector('[data-slot="progress-value"]')).toHaveTextContent("٦٠٪");
	});
});
