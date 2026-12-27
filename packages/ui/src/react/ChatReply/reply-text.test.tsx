import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatReply } from "./ChatReply.js";

afterEach(cleanup);

const table =
	"| Who | Task | Status |\n|:---|:---:|---:|\n| Rio | [Reviews](https://example.com) | **Waiting** |\n| Zurich | a\\|b |";

describe("ChatReply tables and breaks", () => {
	it("draws a Markdown table with alignment, links and bold", () => {
		render(<ChatReply reply={`The squad\n${table}\nAfter.`} />);
		const scroll = screen.getByRole("group", { name: "Table" });
		expect(scroll).toHaveAttribute("tabindex", "0");
		const headers = within(scroll).getAllByRole("columnheader");
		expect(headers.map((header) => [header.textContent, header.dataset["align"]])).toEqual([
			["Who", "start"],
			["Task", "center"],
			["Status", "end"],
		]);
		expect(within(scroll).getByRole("link", { name: "Reviews" })).toHaveAttribute("href", "https://example.com");
		expect(within(scroll).getByText("Waiting").tagName).toBe("STRONG");
		expect(within(scroll).getByText("a|b")).toBeInTheDocument();
		expect(within(scroll).getAllByRole("row")).toHaveLength(3);
		expect(screen.getByText("After.")).toBeInTheDocument();
	});

	it("runs right to left in Arabic", () => {
		render(<ChatReply reply={"| من | الحالة |\n|---|---|\n| ريو | يعمل |"} locale="ar" />);
		expect(screen.getByRole("group", { name: "جدول" })).toHaveAttribute("dir", "rtl");
	});

	it("shows no raw bars while a table streams in", () => {
		const view = render(<ChatReply reply="" isStreaming />);
		for (let end = 0; end <= table.length; end += 1) {
			view.rerender(<ChatReply reply={table.slice(0, end)} isStreaming />);
			const paragraphs = view.container.querySelectorAll("p");
			expect([...paragraphs].map((p) => p.textContent).join("")).not.toContain("|");
		}
		expect(screen.getByRole("table")).toBeInTheDocument();
	});

	it("leaves a line with bars that is not a table", () => {
		render(<ChatReply reply={"A | B\nnext"} />);
		expect(screen.getByText("A | B next")).toBeInTheDocument();
	});

	it("draws nothing for a line that is only a break, and keeps other HTML as text", () => {
		const { container } = render(<ChatReply reply={"One\n<br>\nTwo <br> three\n<br/>\n<hr>"} />);
		expect([...container.querySelectorAll("p")].map((p) => p.textContent)).toEqual(["One", "Two <br> three", "<hr>"]);
	});
});

const block = (program: string) => `\`\`\`openui\n${program}\n\`\`\``;

describe("ChatReply fault line", () => {
	it.each([
		["en", "This part could not be shown."],
		["ar", "تعذّر عرض هذا الجزء."],
	] as const)("says so in %s when a finished block draws nothing", (locale, line) => {
		render(<ChatReply reply={block('root = StatTile({a: 1}, "2")')} locale={locale} onError={() => {}} />);
		expect(screen.getByText(line)).toBeInTheDocument();
	});

	it("never shows it while the reply streams, or for a block that draws", () => {
		const view = render(<ChatReply reply={block("root = Nothing()")} isStreaming onError={() => {}} />);
		expect(screen.queryByText("This part could not be shown.")).not.toBeInTheDocument();
		view.rerender(<ChatReply reply={block('root = Badge("Ready")')} isStreaming={false} />);
		expect(screen.queryByText("This part could not be shown.")).not.toBeInTheDocument();
		cleanup();
		render(<ChatReply reply={'```openui\nroot = Card("a"'} onError={() => {}} />);
		expect(screen.queryByText("This part could not be shown.")).not.toBeInTheDocument();
	});

	it("still reports the faults that the repair cannot remove", async () => {
		const onError = vi.fn();
		render(<ChatReply reply={block('root = StatTile({a: 1}, "2")')} onError={onError} />);
		await vi.waitFor(() => expect(onError.mock.calls.at(-1)?.[0].length).toBeGreaterThan(0));
	});
});

describe("a block and a table that stream in", () => {
	it("says that a block failed when its finished form draws nothing", async () => {
		const prefix = '```openui\nroot = Card("T", [Badge("B")]';
		const view = render(<ChatReply reply={prefix} isStreaming />);
		expect(view.getByText("B")).toBeInTheDocument();
		view.rerender(<ChatReply reply={`${prefix}, 42)\n\`\`\``} isStreaming={false} />);
		expect(await view.findByText("This part could not be shown.")).toBeInTheDocument();
	});

	it.each(["Summary\n| A | B |\n|---|---|\n| 1 | 2 |", "A | B\n--|--\n1 | 2"])(
		"shows no raw bar after the header line of %j",
		(reply) => {
			const view = render(<ChatReply reply="" isStreaming />);
			for (let end = reply.indexOf("B") + 1; end <= reply.length; end += 1) {
				const prefix = reply.slice(0, end);
				if (!prefix.slice(prefix.indexOf("B")).includes("\n")) continue;
				view.rerender(<ChatReply reply={prefix} isStreaming />);
				expect(view.container.textContent, JSON.stringify(prefix)).not.toContain("|");
			}
			expect(view.getByRole("table")).toBeInTheDocument();
		},
	);
});
