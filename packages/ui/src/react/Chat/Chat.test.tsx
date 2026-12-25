import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AgentRun } from "../AgentRun/AgentRun.js";
import {
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatEmptyState,
	ChatError,
	ChatHeader,
	ChatLog,
	ChatStep,
	ChatUserMessage,
	ChatWorking,
} from "./Chat.js";

let notifyResize: () => void;
const disconnect = vi.fn();
beforeEach(() => {
	disconnect.mockClear();
	vi.stubGlobal(
		"ResizeObserver",
		class {
			constructor(callback: () => void) {
				notifyResize = callback;
			}
			observe() {}
			disconnect = disconnect;
		},
	);
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe("Chat surface", () => {
	it("renders user messages as bubbles and replies as plain step content", () => {
		const { getByRole, getByText } = render(
			<ChatLog>
				<ChatUserMessage>Help me plan</ChatUserMessage>
				<ChatStep name="Planner" reply={<p>Here is a plan</p>} />
			</ChatLog>,
		);
		expect(getByRole("log")).toHaveAttribute("aria-live", "polite");
		expect(getByRole("log")).toHaveAttribute("tabindex", "0");
		expect(getByText("Help me plan")).toHaveClass("ts-chat__user-message");
		expect(getByText("Here is a plan").parentElement).toHaveClass("ts-chat__reply");
	});

	it.each(["ltr", "rtl"])("follows nested reply growth only while pinned in %s", (dir) => {
		function Reply() {
			const [expanded, setExpanded] = useState(false);
			return (
				<button type="button" onClick={() => setExpanded(true)}>
					{expanded ? "Expanded reply" : "Expand reply"}
				</button>
			);
		}
		const onScroll = vi.fn();
		const { getByRole, unmount } = render(
			<ChatLog dir={dir} onScroll={onScroll}>
				<ChatStep name="Planner" reply={<Reply />} />
			</ChatLog>,
		);
		const log = getByRole("log");
		let height = 400;
		Object.defineProperties(log, {
			scrollHeight: { get: () => height },
			clientHeight: { value: 100 },
		});
		act(() => notifyResize());
		expect(log.scrollTop).toBe(400);
		log.scrollTop = 300;
		fireEvent.scroll(log);
		fireEvent.click(getByRole("button", { name: "Expand reply" }));
		height = 500;
		act(() => notifyResize());
		expect(log.scrollTop).toBe(500);
		log.scrollTop = 100;
		fireEvent.scroll(log);
		height = 600;
		act(() => notifyResize());
		expect(log.scrollTop).toBe(100);
		log.scrollTop = 500;
		fireEvent.scroll(log);
		height = 700;
		act(() => notifyResize());
		expect(log.scrollTop).toBe(700);
		expect(onScroll).toHaveBeenCalledTimes(3);
		unmount();
		expect(disconnect).toHaveBeenCalled();
	});

	// jsdom has no layout: a log that clamps scrollTop as a browser does.
	function fakeLayout(log: HTMLElement, height: number) {
		const size = { height, top: 0 };
		const clamp = (top: number) => Math.min(top, size.height - 100);
		Object.defineProperties(log, {
			scrollHeight: { get: () => size.height },
			clientHeight: { value: 100 },
			scrollTop: { get: () => clamp(size.top), set: (top: number) => (size.top = clamp(top)) },
		});
		return size;
	}

	it("keeps following when content grows before the event of its own scroll", () => {
		const { getByRole } = render(<ChatLog />);
		const log = getByRole("log");
		const size = fakeLayout(log, 400);
		act(() => notifyResize());
		expect(log.scrollTop).toBe(300);
		size.height = 1000;
		fireEvent.scroll(log);
		act(() => notifyResize());
		expect(log.scrollTop).toBe(900);
	});

	it("keeps following after shrinking content clamps the log", () => {
		const { getByRole } = render(<ChatLog />);
		const log = getByRole("log");
		const size = fakeLayout(log, 1000);
		act(() => notifyResize());
		fireEvent.scroll(log);
		size.height = 500;
		act(() => notifyResize());
		size.height = 900;
		fireEvent.scroll(log);
		act(() => notifyResize());
		expect(log.scrollTop).toBe(800);
	});

	it("gives the log element to a ref of the host", () => {
		const object = createRef<HTMLDivElement>();
		const detach = vi.fn();
		const callback = vi.fn(() => detach);
		const first = render(<ChatLog ref={object} />);
		expect(object.current).toBe(first.getByRole("log"));
		first.unmount();
		expect(object.current).toBeNull();
		const second = render(<ChatLog ref={callback} />);
		expect(callback).toHaveBeenCalledExactlyOnceWith(second.getByRole("log"));
		second.unmount();
		expect(detach).toHaveBeenCalledOnce();
	});

	it("gives each other part's element to a ref of the host", () => {
		const refs = Array.from({ length: 9 }, () => createRef<never>());
		const [chat, header, user, assistant, working, error, step, empty, composer] = refs;
		render(
			<Chat ref={chat}>
				<ChatHeader ref={header} />
				<ChatUserMessage ref={user} />
				<ChatAssistantMessage ref={assistant} />
				<ChatWorking ref={working} />
				<ChatError ref={error} />
				<ChatStep name="Planner" ref={step} />
				<ChatEmptyState ref={empty} />
				<ChatComposer ref={composer} onSend={() => undefined} />
			</Chat>,
		);
		for (const ref of refs) expect(ref.current).toBeInstanceOf(HTMLElement);
	});

	it("shows running, status and response id states", () => {
		const { getByText, container } = render(
			<ChatStep name="Research" status="Blocked" statusVariant="danger" responseId="resp_123" running />,
		);
		expect(getByText("Blocked")).toHaveClass("ts-chat__status--danger");
		expect(getByText("resp_123")).toHaveClass("ts-chat__response-id");
		expect(container.querySelector(".ts-chat__spinner")).toBeInTheDocument();
	});

	it("disables empty send and sends with Enter", () => {
		const onSend = vi.fn();
		const { getByRole } = render(<ChatComposer onSend={onSend} />);
		const input = getByRole("textbox", { name: "Message" });
		const send = getByRole("button", { name: "Send" });
		expect(send).toBeDisabled();
		fireEvent.input(input, { target: { value: "Hello" } });
		expect(send).toBeEnabled();
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onSend).toHaveBeenCalledWith("Hello");
	});

	it("does not send during IME composition but sends after composition", () => {
		const onSend = vi.fn();
		const { getByRole } = render(<ChatComposer defaultValue="こんにちは" onSend={onSend} />);
		const input = getByRole("textbox", { name: "Message" });
		fireEvent.keyDown(input, { key: "Enter", isComposing: true });
		expect(onSend).not.toHaveBeenCalled();
		expect(input).toHaveValue("こんにちは");
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onSend).toHaveBeenCalledExactlyOnceWith("こんにちは");
		expect(input).toHaveValue("");
	});

	it("blocks sending while busy and exposes Stop", () => {
		const onSend = vi.fn();
		const onStop = vi.fn();
		const { getByRole } = render(<ChatComposer defaultValue="Hello" onSend={onSend} onStop={onStop} busy />);
		fireEvent.keyDown(getByRole("textbox"), { key: "Enter" });
		expect(onSend).not.toHaveBeenCalled();
		fireEvent.click(getByRole("button", { name: "Stop" }));
		expect(onStop).toHaveBeenCalledOnce();
	});

	it("renders the empty state and leaves composer focus available", () => {
		const { getByRole, getByText } = render(
			<>
				<ChatEmptyState />
				<ChatComposer onSend={() => undefined} />
			</>,
		);
		expect(getByText("Preview your agent")).toBeInTheDocument();
		const input = getByRole("textbox", { name: "Message" });
		input.focus();
		expect(input).toHaveFocus();
	});

	it("uses neutral Arabic labels by locale", () => {
		const { getByRole, getByText } = render(
			<>
				<ChatEmptyState locale="ar" />
				<ChatComposer locale="ar" onSend={() => undefined} busy onStop={() => undefined} />
			</>,
		);
		expect(getByText("معاينة الوكيل")).toBeInTheDocument();
		expect(getByRole("textbox", { name: "رسالة" })).toHaveAttribute("placeholder", "اكتب رسالة");
		expect(getByRole("button", { name: "إيقاف" })).toBeInTheDocument();
	});

	it("renders assistant replies without a name row", () => {
		const { getByText, container } = render(<ChatAssistantMessage>Plan ready</ChatAssistantMessage>);
		expect(getByText("Plan ready")).toHaveClass("ts-chat__assistant");
		expect(container.querySelector("strong")).toBeNull();
	});

	it("announces the working state with a default label per locale", () => {
		const { getByRole, rerender } = render(<ChatWorking glyph={<svg />} />);
		expect(getByRole("status")).toHaveTextContent("Working");
		rerender(<ChatWorking locale="ar" />);
		expect(getByRole("status")).toHaveTextContent("جارٍ العمل");
	});

	it("shows an error with its message and a working retry", () => {
		const onRetry = vi.fn();
		const { getByRole } = render(<ChatError onRetry={onRetry}>Sign in to use this demo.</ChatError>);
		expect(getByRole("alert")).toHaveTextContent("Something went wrong");
		expect(getByRole("alert")).toHaveTextContent("Sign in to use this demo.");
		fireEvent.click(getByRole("button", { name: "Retry" }));
		expect(onRetry).toHaveBeenCalledOnce();
	});

	it("labels the step retry in Arabic by default and lets retryLabel win", () => {
		const onRetry = vi.fn();
		const { getByRole, rerender } = render(<ChatStep locale="ar" name="بيزا" onRetry={onRetry} />);
		fireEvent.click(getByRole("button", { name: "إعادة المحاولة" }));
		expect(onRetry).toHaveBeenCalledOnce();
		rerender(<ChatStep locale="ar" name="بيزا" onRetry={onRetry} retryLabel="حاول مرة أخرى" />);
		expect(getByRole("button", { name: "حاول مرة أخرى" })).toBeInTheDocument();
	});

	it("uses the English placeholder by default", () => {
		const { getByRole } = render(<ChatComposer onSend={() => {}} />);
		expect(getByRole("textbox", { name: "Message" })).toHaveAttribute("placeholder", "Ask anything");
	});

	it("shows message attribution and an attached AgentRun on ChatAssistantMessage and ChatStep", () => {
		const run = (
			<AgentRun
				agent="pisa"
				title="Prepare express dispatch"
				state="working"
				elapsed="00:18"
				steps={[{ id: "waybill", label: "Request Aramex express waybill", status: "active" }]}
			/>
		);
		const { container, getByText, getByRole, rerender } = render(
			<ChatAssistantMessage author="Pisa" invokedBy="Moe" timestamp="09:42" run={run}>
				Checking Riyadh stock for order #1044.
			</ChatAssistantMessage>,
		);
		expect(container.querySelector(".ts-chat__author")).toHaveTextContent("Pisa");
		expect(getByText("via Moe")).toHaveAttribute("data-slot", "message-attribution");
		expect(getByText("09:42")).toBeInTheDocument();
		expect(getByRole("article", { name: "Prepare express dispatch — Pisa, Working" })).toBeInTheDocument();

		rerender(<ChatStep name="بيزا" invokedBy="مو" locale="ar" reply={<p>جارٍ التحقّق من المخزون.</p>} run={run} />);
		expect(getByText("عبر مو")).toHaveAttribute("data-slot", "message-attribution");
		expect(getByRole("article", { name: "Prepare express dispatch — Pisa, Working" })).toBeInTheDocument();
	});
});
