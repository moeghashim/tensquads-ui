import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "./Slider.js";

afterEach(cleanup);

describe("Slider", () => {
	it("wraps SDK slots and responds to keyboard stepping", () => {
		const onValueChange = vi.fn();
		const { getByRole, container } = render(
			<Slider defaultValue={500} min={0} max={1000} step={50} onValueChange={onValueChange}>
				<SliderValue />
				<SliderControl>
					<SliderTrack>
						<SliderIndicator />
						<SliderThumb aria-label="Auto-approve threshold" />
					</SliderTrack>
				</SliderControl>
			</Slider>,
		);
		expect(container.querySelector('[data-slot="slider"]')).toBeInTheDocument();
		expect(container.querySelector('[data-slot="slider-track"]')).toBeInTheDocument();
		expect(container.querySelector('[data-slot="slider-indicator"]')).toBeInTheDocument();
		const thumb = getByRole("slider", { name: "Auto-approve threshold" });
		expect(thumb).toHaveValue("500");
		thumb.focus();
		fireEvent.keyDown(thumb, { key: "ArrowRight" });
		expect(onValueChange).toHaveBeenCalledWith(550, expect.objectContaining({ reason: "step-key" }));
	});

	it("supports two-thumb ranges, disabled state, and OpenUI fixtures", () => {
		const { getAllByRole, unmount } = render(
			<Slider defaultValue={[150, 850]} min={0} max={1000} step={50} disabled>
				<SliderControl>
					<SliderTrack>
						<SliderIndicator />
						<SliderThumb index={0} aria-label="Minimum" />
						<SliderThumb index={1} aria-label="Maximum" />
					</SliderTrack>
				</SliderControl>
			</Slider>,
		);
		const thumbs = getAllByRole("slider");
		expect(thumbs).toHaveLength(2);
		expect(thumbs[0]).toBeDisabled();
		expect(thumbs[1]).toBeDisabled();
		unmount();

		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(`packages/ui/src/react/Slider/Slider.fixture.${locale}.txt`, "utf8");
			const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(view.getByRole("slider")).toBeInTheDocument();
			view.unmount();
		}
	});
});
