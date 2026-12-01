// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { MarkdownProse } from "./markdown-document";

afterEach(cleanup);

test("renders escaped union pipes inside their Markdown table cells", () => {
	render(
		<MarkdownProse
			markdown={String.raw`| Prop | Type | Behaviour |
| --- | --- | --- |
| locale | "en" \| "ar" | Selects the language. |
| icon | ReactNode | Accepts ${"`"}"inbox" \| "code"${"`"} or a React node. |`}
		/>,
	);

	const [headerRow, localeRow, iconRow] = within(screen.getByRole("table")).getAllByRole("row");
	if (!headerRow || !localeRow || !iconRow) {
		throw new Error("Expected three table rows");
	}
	expect(within(headerRow).getAllByRole("columnheader")).toHaveLength(3);
	expect(
		within(localeRow)
			.getAllByRole("cell")
			.map((cell) => cell.textContent),
	).toEqual(["locale", '"en" | "ar"', "Selects the language."]);
	expect(
		within(iconRow)
			.getAllByRole("cell")
			.map((cell) => cell.textContent),
	).toEqual(["icon", "ReactNode", 'Accepts "inbox" | "code" or a React node.']);
});
