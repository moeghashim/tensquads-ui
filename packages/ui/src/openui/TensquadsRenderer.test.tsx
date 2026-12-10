import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

describe("TensquadsRenderer", () => {
	it("calls onError with an empty array on a valid stream render", async () => {
		const onError = vi.fn();
		const { getByText } = render(
			<TensquadsRenderer stream='root = Badge("Ready", "success")' locale="en" onError={onError} />,
		);
		expect(getByText("Ready")).toBeInTheDocument();
		await waitFor(() => {
			expect(onError).toHaveBeenCalledWith([]);
		});
	});
});
