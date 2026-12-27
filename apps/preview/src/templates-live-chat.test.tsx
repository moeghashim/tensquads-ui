// @vitest-environment jsdom

import { ChatReply } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { render, waitFor } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { recorded } from "../../../templates/live-chat/server/samples";

const locales: Locale[] = ["en", "ar"];
/** The part of each reply that shows the person something to see or do. */
const drawn: Record<string, string> = {
	sales: ".ts-bar-chart",
	orders: "table",
	refund: ".ts-approval-card",
	delivery: "form",
	product: "form",
};

describe("live chat sample replies", () => {
	const replies = locales.flatMap((locale) =>
		Object.entries(recorded[locale]).map(([id, reply]) => ({ locale, reply, id })),
	);

	test.each(replies)("$locale reply $id draws without a fault", async ({ locale, reply, id }) => {
		const onError = vi.fn();
		const view = render(<ChatReply reply={reply} locale={locale} onError={onError} />);
		await waitFor(() => expect(view.container.querySelector(drawn[id] ?? "-")).not.toBeNull());
		expect(onError.mock.calls.flatMap(([errors]) => errors)).toEqual([]);
		expect(view.container.querySelectorAll(".ts-chat-reply__openui:empty")).toHaveLength(0);
		expect(reply).not.toContain("·");
	});
});
