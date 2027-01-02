// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { ChatPage } from "../../../templates/chat/ChatPage";

vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
vi.stubGlobal(
	"ResizeObserver",
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	},
);
afterEach(cleanup);

const answer = "This is a sample conversation. Connect your agent to answer new questions.";

test("a question from another page is sent one time, also in strict mode", async () => {
	const page = (question: string) => (
		<StrictMode>
			<ChatPage question={question} />
		</StrictMode>
	);
	const { rerender } = render(page("How many orders today?"));
	expect(await screen.findByText(answer)).toBeTruthy();
	rerender(page("How many orders today?"));
	expect(screen.getAllByText("How many orders today?")).toHaveLength(1);
	expect(screen.getAllByText(answer)).toHaveLength(1);
});
