// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { TeamBoard } from "../../../templates/team-board/TeamBoard";

function stubDesktop(matches: boolean) {
	vi.stubGlobal("matchMedia", () => ({
		matches,
		addEventListener() {},
		removeEventListener() {},
	}));
	vi.stubGlobal(
		"ResizeObserver",
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	);
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-team-board-test]")) {
		document.head.append(
			Object.assign(document.createElement("style"), {
				textContent: "[popover] { display: block !important }",
				"data-team-board-test": "",
			}),
		);
	}
}

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

test("renders TeamBoard with attribution, presence dots, AgentRuns, and RunWaterfall", () => {
	stubDesktop(true);
	const { container } = render(<TeamBoard locale="en" />);

	expect(screen.getByRole("heading", { name: "Team board", level: 1 })).toBeTruthy();
	expect(screen.getAllByText("via Moe").length).toBeGreaterThanOrEqual(2);
	expect(screen.getByText("Prepare express dispatch")).toBeTruthy();
	expect(screen.getByText("Research the Riyadh home-goods market")).toBeTruthy();

	const stack = container.querySelector('[data-slot="avatar-stack"]');
	expect(stack).toBeTruthy();
	const avatars = stack?.querySelectorAll('[data-slot="avatar"]') ?? [];
	expect(avatars.length).toBeGreaterThan(0);
	for (const avatar of avatars) {
		expect(avatar.querySelector("[data-presence]")).toBeTruthy();
	}
});

test("emits mention, post, reply, react, and run actions from plain data", () => {
	stubDesktop(true);
	const onPost = vi.fn();
	const onReply = vi.fn();
	const onReact = vi.fn();
	const onMention = vi.fn();
	const onRunAction = vi.fn();

	render(
		<TeamBoard
			locale="en"
			onPost={onPost}
			onReply={onReply}
			onReact={onReact}
			onMention={onMention}
			onRunAction={onRunAction}
		/>,
	);

	// React to first message
	const ackButtons = screen.getAllByRole("button", { name: /^Ack/ });
	fireEvent.click(ackButtons[0]!);
	expect(onReact).toHaveBeenCalledWith("m1", "Ack");

	// Reply to first message
	const replyButtons = screen.getAllByRole("button", { name: "Reply" });
	fireEvent.click(replyButtons[0]!);
	expect(screen.getByText("Replying to Moe")).toBeTruthy();

	// Mention via keyboard in composer
	const composer = screen.getByRole("textbox", {
		name: "Message the team or @mention a squadmate",
	}) as HTMLTextAreaElement;
	composer.value = "Check with @Pi";
	fireEvent.input(composer);
	const listbox = screen.getByRole("listbox", { name: "Mention" });
	expect(within(listbox).getByRole("option", { name: /Pisa/ })).toBeTruthy();
	fireEvent.keyDown(composer, { key: "Enter" });
	expect(onMention).toHaveBeenCalledWith(expect.objectContaining({ id: "pisa" }));

	// Submit message
	fireEvent.click(screen.getByRole("button", { name: "Send message" }));
	expect(onReply).toHaveBeenCalledWith("m1", "Check with @Pisa");
	expect(onPost).toHaveBeenCalledWith({ text: "Check with @Pisa", mentions: ["Pisa"], replyToId: "m1" });

	// Trigger AgentRun Ship action
	fireEvent.click(screen.getByRole("button", { name: "Ship" }));
	expect(onRunAction).toHaveBeenCalledWith("run-409", expect.objectContaining({ name: "ship" }));
});

test("uses segmented tabs and opens run timeline as a bottom sheet on phones", () => {
	stubDesktop(false);
	render(<TeamBoard locale="ar" />);

	expect(screen.getByRole("heading", { name: "لوحة الفريق", level: 1 })).toBeTruthy();
	expect(screen.getAllByText("عبر مو").length).toBeGreaterThanOrEqual(2);

	const liveWorkTab = screen.getByRole("radio", { name: /العمل الجاري/ });
	fireEvent.click(liveWorkTab);
	expect(screen.getByText("بحث سوق المستلزمات المنزلية في الرياض")).toBeTruthy();

	const timelineButton = screen.getByRole("button", { name: /الخط الزمني: مطابقة دفعة تسوية مدى/ });
	fireEvent.click(timelineButton);
	const dialog = screen.getByRole("dialog");
	expect(within(dialog).getByText("الخط الزمني للمهمة")).toBeTruthy();
	expect(within(dialog).getByText("بدء المطابقة")).toBeTruthy();
});
