import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import {
	Pagination,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationList,
	PaginationNext,
	PaginationPrevious,
} from "./Pagination.js";

afterEach(cleanup);

describe("Pagination", () => {
	it("moves between pages via clicks and disables boundary steps", () => {
		const onPageChange = vi.fn();

		render(
			<Pagination aria-label="Orders pagination" pageCount={12} defaultPage={1} onPageChange={onPageChange}>
				<PaginationList>
					{({ items }) => (
						<>
							<PaginationItem>
								<PaginationPrevious aria-label="Previous page" />
							</PaginationItem>
							{items.map((item) => (
								<PaginationItem key={item}>
									{typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
								</PaginationItem>
							))}
							<PaginationItem>
								<PaginationNext aria-label="Next page" />
							</PaginationItem>
						</>
					)}
				</PaginationList>
			</Pagination>,
		);

		const prev = screen.getByRole("button", { name: "Previous page" });
		const next = screen.getByRole("button", { name: "Next page" });
		const page1 = screen.getByRole("button", { name: "1" });
		const page3 = screen.getByRole("button", { name: "3" });

		expect(prev).toHaveAttribute("aria-disabled", "true");
		expect(page1).toHaveAttribute("aria-current", "page");

		fireEvent.click(next);
		expect(onPageChange).toHaveBeenCalledWith(2, expect.objectContaining({ reason: "next-press" }));
		expect(prev).not.toHaveAttribute("aria-disabled", "true");

		fireEvent.click(page3);
		expect(page3).toHaveAttribute("aria-current", "page");
		expect(onPageChange).toHaveBeenCalledWith(3, expect.objectContaining({ reason: "item-press" }));
	});

	it("renders English and Arabic OpenUI fixtures", () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(resolve(import.meta.dirname, `Pagination.fixture.${locale}.txt`), "utf8");
			const { unmount } = render(<TensquadsRenderer stream={fixture} locale={locale} />);
			expect(
				screen.getByRole("navigation", { name: locale === "ar" ? "ترقيم صفحات الطلبات" : "Orders pagination" }),
			).toBeVisible();
			expect(screen.getByRole("button", { name: "3" })).toHaveAttribute("aria-current", "page");
			unmount();
		}
	});
});
