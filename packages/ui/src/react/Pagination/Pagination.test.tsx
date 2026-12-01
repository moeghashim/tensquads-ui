import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type Ref } from "react";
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
	it("runs callback ref cleanup when the list ref changes and unmounts", () => {
		const firstCleanup = vi.fn();
		const secondCleanup = vi.fn();
		const firstRef = vi.fn((_node: HTMLElement | null) => firstCleanup);
		const secondRef = vi.fn((_node: HTMLElement | null) => secondCleanup);
		const view = (ref: Ref<HTMLUListElement>) => (
			<Pagination aria-label="Pages" pageCount={3}>
				<PaginationList ref={ref}>
					<PaginationItem>
						<PaginationLink page={1} />
					</PaginationItem>
				</PaginationList>
			</Pagination>
		);
		const { rerender, unmount } = render(view(firstRef));
		const node = firstRef.mock.calls.at(-1);
		expect(node?.[0]).toBeInstanceOf(HTMLElement);
		expect(firstCleanup).not.toHaveBeenCalled();

		rerender(view(secondRef));
		expect(firstCleanup).toHaveBeenCalledTimes(1);
		expect(firstRef).not.toHaveBeenCalledWith(null);
		expect(secondRef).toHaveBeenCalledWith(node?.[0]);
		expect(secondCleanup).not.toHaveBeenCalled();

		unmount();
		expect(firstCleanup).toHaveBeenCalledTimes(1);
		expect(secondCleanup).toHaveBeenCalledTimes(1);
		expect(secondRef).not.toHaveBeenCalledWith(null);
	});

	it("clears legacy callback and object refs on detach", () => {
		const callbackRef = vi.fn((_node: HTMLElement | null) => {});
		const objectRef = createRef<HTMLUListElement>();
		const view = (ref: Ref<HTMLUListElement>) => (
			<Pagination aria-label="Pages" pageCount={3}>
				<PaginationList ref={ref}>
					<PaginationItem>
						<PaginationLink page={1} />
					</PaginationItem>
				</PaginationList>
			</Pagination>
		);
		const { rerender, unmount } = render(view(callbackRef));
		expect(callbackRef.mock.calls.at(-1)?.[0]).toBeInstanceOf(HTMLElement);
		rerender(view(objectRef));
		expect(callbackRef).toHaveBeenLastCalledWith(null);
		expect(objectRef.current).toBeInstanceOf(HTMLElement);
		unmount();
		expect(objectRef.current).toBeNull();
	});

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
