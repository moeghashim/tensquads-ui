import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Skeleton, SkeletonResolve } from "./Skeleton.js";

afterEach(cleanup);

describe("Skeleton", () => {
	it("renders decorative placeholders by default and status role when labeled", () => {
		const { container, rerender } = render(<Skeleton variant="title" />);
		const title = container.querySelector('[data-slot="skeleton"]');
		expect(title).toHaveAttribute("data-variant", "title");
		expect(title).toHaveAttribute("aria-hidden", "true");

		rerender(<Skeleton variant="text" lines={3} label="Loading order summary" />);
		const group = screen.getByRole("status", { name: "Loading order summary" });
		expect(group).toHaveAttribute("aria-busy", "true");
		expect(group.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(3);
	});

	it("transitions SkeletonResolve between resolving and resolved states", () => {
		const { container, rerender } = render(
			<SkeletonResolve loading fallback={<Skeleton variant="title" />} label="Loading order">
				<div>Order #1044</div>
			</SkeletonResolve>,
		);

		const root = container.querySelector('[data-slot="skeleton-resolve"]');
		expect(root).toHaveAttribute("data-ts-resolving", "");
		expect(root).toHaveAttribute("aria-busy", "true");
		expect(screen.getByRole("status")).toHaveTextContent("Loading order");

		rerender(
			<SkeletonResolve loading={false} fallback={<Skeleton variant="title" />} label="Loading order">
				<div>Order #1044</div>
			</SkeletonResolve>,
		);
		expect(root).not.toHaveAttribute("data-ts-resolving");
		expect(root).toHaveAttribute("data-ts-resolved", "");
		expect(root).not.toHaveAttribute("aria-busy");
		expect(screen.getByText("Order #1044")).toBeInTheDocument();
	});

	it("applies width only to the group so non-tail lines fill 100% and the tail stays shorter", () => {
		const css = readFileSync(resolve(import.meta.dirname, "../../styles/skeleton.css"), "utf8");
		// jsdom's CSSOM ignores @layer blocks, so unwrap the top-level @layer tensquads wrapper for computed-style resolution.
		const unwrappedCss = css.replace(/^@layer\s+tensquads\s*\{/, "").replace(/\}\s*$/, "");
		const styleEl = document.createElement("style");
		styleEl.textContent = unwrappedCss;
		document.head.appendChild(styleEl);
		try {
			const { container } = render(<Skeleton variant="text" lines={3} width="50%" />);
			const group = container.querySelector('[data-slot="skeleton-group"]');
			const lines = container.querySelectorAll('[data-slot="skeleton"]');
			expect(group).not.toBeNull();
			expect(lines).toHaveLength(3);

			const groupStyle = getComputedStyle(group as Element);
			const line1Style = getComputedStyle(lines[0] as Element);
			const line2Style = getComputedStyle(lines[1] as Element);
			const tailStyle = getComputedStyle(lines[2] as Element);

			expect(groupStyle.getPropertyValue("inline-size")).toBe("50%");
			expect(line1Style.getPropertyValue("inline-size")).toBe("100%");
			expect(line2Style.getPropertyValue("inline-size")).toBe("100%");
			expect(tailStyle.getPropertyValue("inline-size")).toBe("74%");

			const { container: singleContainer } = render(<Skeleton variant="text" width="50%" />);
			const single = singleContainer.querySelector('[data-slot="skeleton"]');
			expect(getComputedStyle(single as Element).getPropertyValue("inline-size")).toBe("50%");
		} finally {
			styleEl.remove();
		}
	});

	it.each(["en", "ar"] as const)("renders the %s OpenUI fixture", (locale) => {
		const fixture = readFileSync(resolve(import.meta.dirname, `Skeleton.fixture.${locale}.txt`), "utf8");
		render(<TensquadsRenderer stream={fixture} locale={locale} />);
		const status = screen.getByRole("status");
		expect(status).toHaveAttribute("aria-busy", "true");
		expect(status.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(2);
	});
});
