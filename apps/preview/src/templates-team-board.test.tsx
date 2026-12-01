// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { createTeamBoardSampleData, TeamBoard } from "../../../templates/team-board/TeamBoard";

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
	Element.prototype.scrollIntoView = () => {};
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
	const menu = screen.getByRole("menu", { name: "Mention" });
	fireEvent.click(within(menu).getByRole("menuitem", { name: "Pisa" }));
	expect(onMention).toHaveBeenCalledWith(expect.objectContaining({ id: "pisa" }));

	// Submit message
	fireEvent.click(screen.getByRole("button", { name: "Send message" }));
	expect(onReply).toHaveBeenCalledWith("m1", "Check with @Pisa");
	expect(onPost).toHaveBeenCalledWith({ text: "Check with @Pisa", mentions: ["pisa"], replyToId: "m1" });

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

for (const [locale, direction, name, partial, composerLabel, mentionLabel, sendLabel] of [
	["en", "ltr", "Moe Ghashim", "Moe Gh", "Message the team or @mention a squadmate", "Mention a member", "Send message"],
	["ar", "rtl", "مو غاشم", "مو غا", "اكتب للفريق أو أشر إلى أحد أعضاء الفريق بـ @", "الإشارة إلى عضو", "إرسال الرسالة"],
] as const) {
	test(`preserves full ${locale} member names and emits IDs`, () => {
		stubDesktop(true);
		const onPost = vi.fn();
		const onMention = vi.fn();
		const { container } = render(
			<div dir={direction}>
				<TeamBoard locale={locale} members={[
			{ id: "member-full", kind: "person", name, role: "Owner", initials: "MG", presence: "online" },
			{ id: "member-short", kind: "person", name: name.split(" ")[0]!, role: "Member" },
		]} messages={[
			{ id: "person", kind: "person", author: "Owner", timestamp: "Now", text: `Ask @${name}.` },
			{ id: "agent", kind: "squadmate", author: "Pisa", squadmate: "pisa", timestamp: "Now", text: `Thanks @${name}.` },
		]} onPost={onPost} onMention={onMention} />
			</div>,
		);
		expect(
			Array.from(container.querySelectorAll(".template-board__mention"), (element) => element.textContent),
		).toEqual([`@${name}`, `@${name}`]);
		const composer = screen.getByRole("textbox", { name: composerLabel });
		fireEvent.input(composer, { target: { value: `Ask @${partial}` } });
		fireEvent.click(screen.getByRole("menuitem", { name, exact: true }));
		expect(onMention).toHaveBeenCalledWith(expect.objectContaining({ id: "member-full" }));
		expect((composer as HTMLTextAreaElement).value).toBe(`Ask @${name} `);
		fireEvent.click(screen.getByRole("button", { name: sendLabel }));
		expect(onPost).toHaveBeenLastCalledWith({ text: `Ask @${name}`, mentions: ["member-full"], replyToId: undefined });
		fireEvent.input(composer, { target: { value: "@Unknown" } });
		fireEvent.click(screen.getByRole("button", { name: sendLabel }));
		expect(onPost).toHaveBeenLastCalledWith({ text: "@Unknown", mentions: [], replyToId: undefined });
		fireEvent.click(screen.getByRole("button", { name: mentionLabel }));
		expect(screen.getByRole("menuitem", { name, exact: true })).toBeTruthy();
	});
}

test("sample Ship confirmation offers no unsupported Undo", async () => {
	stubDesktop(true);
	render(<TeamBoard />);
	fireEvent.click(screen.getByRole("button", { name: "Ship" }));
	expect(await screen.findByText("Dispatch confirmation shipped")).toBeTruthy();
	expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
});

test("caller data emits actions without claiming successful outcomes", () => {
	stubDesktop(true);
	const sample = createTeamBoardSampleData("en");
	const onRunAction = vi.fn();
	const onJobAction = vi.fn();
	const onBoardRules = vi.fn();
	const { container } = render(
		<TeamBoard
			runs={sample.runs}
			jobs={sample.jobs}
			onRunAction={onRunAction}
			onJobAction={onJobAction}
			onBoardRules={onBoardRules}
		/>,
	);
	for (const name of ["Ship", "View draft", "Pause", "Resume", "Retry"]) {
		for (const button of screen.queryAllByRole("button", { name, exact: true })) fireEvent.click(button);
	}
	fireEvent.click(screen.getByRole("button", { name: "Board rules" }));
	expect(onRunAction).toHaveBeenCalled();
	expect(onJobAction).toHaveBeenCalled();
	expect(onBoardRules).toHaveBeenCalledOnce();
	expect(container.querySelector('[data-slot="toast"]')).toBeNull();
});
