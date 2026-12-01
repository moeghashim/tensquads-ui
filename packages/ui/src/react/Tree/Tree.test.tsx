import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "./Tree.js";
import { TreeOpenUI } from "./Tree.openui.js";

beforeEach(() => {
	Element.prototype.getAnimations = () => [];
});
afterEach(cleanup);

describe("Tree", () => {
	it("accepts three OpenUI levels and rejects a fourth without discarding it", () => {
		const mugs = { value: "mugs", label: "Mugs" };
		const tableware = { value: "tableware", label: "Tableware", children: [mugs] };
		const catalog = { value: "catalog", label: "Catalog", children: [tableware] };
		const props = { label: "Catalog", items: [catalog] };
		expect(TreeOpenUI.props.parse(props)).toEqual(props);
		const tooDeep = {
			...props,
			items: [
				{
					...catalog,
					children: [
						{
							...tableware,
							children: [{ ...mugs, children: [{ value: "stoneware", label: "Stoneware" }] }],
						},
					],
				},
			],
		};
		expect(TreeOpenUI.props.safeParse(tooDeep).success).toBe(false);
	});

	it("expands branches, navigates with arrow keys, selects items, and skips disabled activation", () => {
		const onValueChange = vi.fn();

		render(
			<Tree aria-label="Store catalog" defaultExpanded={["catalog"]} onValueChange={onValueChange}>
				<TreeItem value="catalog">
					<TreeItemLabel>
						<TreeItemIndicator />
						<span>Catalog</span>
					</TreeItemLabel>
					<TreeGroup>
						<TreeItem value="tableware">
							<TreeItemLabel>
								<TreeItemIndicator />
								<span>Tableware</span>
							</TreeItemLabel>
							<TreeGroup>
								<TreeItem value="mugs">
									<TreeItemLabel>Stoneware mugs</TreeItemLabel>
								</TreeItem>
							</TreeGroup>
						</TreeItem>
						<TreeItem value="archived" disabled>
							<TreeItemLabel>Archived seasonal</TreeItemLabel>
						</TreeItem>
					</TreeGroup>
				</TreeItem>
			</Tree>,
		);

		const catalog = screen.getByRole("treeitem", { name: "Catalog" });
		const tableware = screen.getByRole("treeitem", { name: "Tableware" });
		const archived = screen.getByRole("treeitem", { name: "Archived seasonal" });

		expect(catalog).toHaveAttribute("aria-expanded", "true");
		expect(tableware).toHaveAttribute("aria-expanded", "false");
		expect(archived).toHaveAttribute("aria-disabled", "true");

		catalog.focus();
		fireEvent.keyDown(catalog, { key: "ArrowDown" });
		expect(tableware).toHaveFocus();
		fireEvent.keyDown(tableware, { key: "ArrowRight" });
		expect(tableware).toHaveAttribute("aria-expanded", "true");

		const mugs = screen.getByRole("treeitem", { name: "Stoneware mugs" });
		fireEvent.keyDown(tableware, { key: "ArrowDown" });
		expect(mugs).toHaveFocus();
		fireEvent.keyDown(mugs, { key: "Enter" });
		expect(mugs).toHaveAttribute("aria-selected", "true");
		expect(onValueChange).toHaveBeenCalledWith("mugs", expect.any(Object));
	});

	it("renders English and Arabic OpenUI fixtures", () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(resolve(import.meta.dirname, `Tree.fixture.${locale}.txt`), "utf8");
			const { unmount } = render(<TensquadsRenderer stream={fixture} locale={locale} />);
			expect(screen.getByRole("tree", { name: locale === "ar" ? "كتالوج المتجر" : "Store catalog" })).toBeVisible();
			expect(
				screen.getByRole("treeitem", { name: locale === "ar" ? "الأكواب الفخارية" : "Stoneware mugs" }),
			).toHaveAttribute("aria-selected", "true");
			unmount();
		}
	});
});
