import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import {
	Breadcrumbs,
	BreadcrumbsEllipsis,
	BreadcrumbsItem,
	BreadcrumbsLink,
	BreadcrumbsList,
	BreadcrumbsPage,
	BreadcrumbsSeparator,
} from "./Breadcrumbs.js";

afterEach(cleanup);

describe("Breadcrumbs", () => {
	it("renders nav with ordered list, aria-current page, hidden separators, and render prop", () => {
		render(
			<Breadcrumbs aria-label="Order trail">
				<BreadcrumbsList>
					<BreadcrumbsItem>
						<BreadcrumbsLink href="#workspace">Store workspace</BreadcrumbsLink>
					</BreadcrumbsItem>
					<BreadcrumbsSeparator />
					<BreadcrumbsItem>
						<BreadcrumbsEllipsis />
					</BreadcrumbsItem>
					<BreadcrumbsSeparator />
					<BreadcrumbsItem>
						<BreadcrumbsLink render={<button type="button" />}>Orders</BreadcrumbsLink>
					</BreadcrumbsItem>
					<BreadcrumbsSeparator />
					<BreadcrumbsItem>
						<BreadcrumbsPage>#1044</BreadcrumbsPage>
					</BreadcrumbsItem>
				</BreadcrumbsList>
			</Breadcrumbs>,
		);

		const nav = screen.getByRole("navigation", { name: "Order trail" });
		expect(nav.querySelector("ol")).not.toBeNull();
		expect(screen.getByRole("link", { name: "Store workspace" })).toHaveAttribute("href", "#workspace");
		expect(screen.getByRole("button", { name: "Orders" })).toBeVisible();
		expect(screen.getByText("#1044")).toHaveAttribute("aria-current", "page");
		expect(nav.querySelectorAll('[data-slot="breadcrumbs-separator"][aria-hidden="true"]')).toHaveLength(3);
	});

	it("renders English and Arabic OpenUI fixtures", () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(resolve(import.meta.dirname, `Breadcrumbs.fixture.${locale}.txt`), "utf8");
			const { unmount } = render(<TensquadsRenderer stream={fixture} locale={locale} />);
			expect(screen.getByRole("navigation", { name: locale === "ar" ? "مسار التنقل" : "Breadcrumb" })).toBeVisible();
			expect(screen.getByText("#1044")).toHaveAttribute("aria-current", "page");
			unmount();
		}
	});
});
