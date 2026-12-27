import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import type { PlatformApprovalRequest } from "../../schemas/platform.js";
import { formatMillionths } from "../../schemas/platform.js";
import { useChat } from "../Chat/useChat.js";
import { ChatReply } from "../ChatReply/ChatReply.js";
import { ApprovalCard } from "./ApprovalCard.js";

afterEach(cleanup);

const request: PlatformApprovalRequest = {
	seq: 1,
	at: "2026-11-19T12:00:00.000Z",
	type: "approval_request",
	approvalId: "a1",
	action: "refund",
	content: "Refund order 42",
	contentHash: "hash-42",
	rule: "daily_limit",
	limit: 20_000_000,
	amount: 42_000_000,
	bot: "support-bot",
	taskId: "task-42",
};

describe("ApprovalCard", () => {
	it("emits each decision with approval id and content hash, then locks", async () => {
		const onDecision = vi.fn();
		render(<ApprovalCard request={request} onDecision={onDecision} actionLabels={{ refund: "Refund" }} />);
		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		expect(onDecision).toHaveBeenCalledWith(
			{
				type: "ApprovalDecision",
				approvalId: "a1",
				contentHash: "hash-42",
				decision: "approve",
			},
			{ scope: "once" },
		);
		expect(await screen.findByText("Approved")).toBeTruthy();
		expect(screen.getByRole("button", { name: "Decline" })).toHaveProperty("disabled", true);
	});
	it("marks the squadmate as done only after an approval", async () => {
		const state = (extra: Partial<Parameters<typeof ApprovalCard>[0]>) => {
			const { container, unmount } = render(
				<ApprovalCard request={request} squadmates={{ "support-bot": "petra" }} {...extra} />,
			);
			const value = container.querySelector(".ts-squadmate")?.getAttribute("data-state");
			unmount();
			return value;
		};
		expect(state({})).toBe("waiting");
		expect(state({ decision: "approve" })).toBe("done");
		expect(state({ decision: "reject" })).toBe("idle");
		expect(state({ expiresAt: 1_000, now: 2_000 })).toBe("idle");
	});
	it("emits reject with the request identifiers", async () => {
		const onDecision = vi.fn();
		render(<ApprovalCard request={request} onDecision={onDecision} />);
		fireEvent.click(screen.getByRole("button", { name: "Decline" }));
		expect(onDecision).toHaveBeenCalledWith({
			type: "ApprovalDecision",
			approvalId: "a1",
			contentHash: "hash-42",
			decision: "reject",
		});
		expect(await screen.findByText("Declined")).toBeInTheDocument();
	});
	it.each(["en", "ar"] as const)("supports card copy overrides in %s", async (locale) => {
		render(
			<ApprovalCard
				request={request}
				locale={locale}
				labels={{
					approve: "Allow",
					decline: "Deny",
					approved: "Allowed",
					declined: "Denied",
					limit: "Cap",
					amount: "Total",
					task: "Job",
				}}
			/>,
		);
		expect(screen.getByText("Total")).toBeTruthy();
		expect(screen.getByText(/Job:/)).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Deny" }));
		expect(await screen.findByText("Denied")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Allow" })).toBeDisabled();
	});
	it("shows amount and task, and resolves agents only through the bot map", () => {
		const { rerender } = render(<ApprovalCard request={request} squadmates={{ "support-bot": "petra" }} />);
		expect(screen.getByText("Amount")).toBeInTheDocument();
		expect(screen.getByText("Task:").parentElement).toHaveTextContent("task-42");
		expect(screen.getByText("Petra")).toBeInTheDocument();
		rerender(<ApprovalCard request={request} />);
		expect(screen.queryByText("Petra")).toBeNull();
		expect(screen.queryByText("support-bot")).toBeNull();
		rerender(<ApprovalCard request={{ ...request, bot: "petra" }} />);
		expect(screen.queryByText("petra")).toBeNull();
	});
	it("hides a null amount", () => {
		render(<ApprovalCard request={{ ...request, amount: null }} />);
		expect(screen.queryByText("Amount")).toBeNull();
	});
	it.each([
		["Allow", "approve", "Approved"],
		["Deny", "reject", "Declined"],
	] as const)("locks an accepted streamed %s decision", async (button, decision, outcome) => {
		const onAction = vi.fn();
		const stream =
			'root = ApprovalCard("a1", "refund", "Refund order 42", "hash-42", null, 20000000, {}, "en", {approve: "Allow", decline: "Deny"})';
		const { container } = render(<TensquadsRenderer stream={stream} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: button }));
		expect(onAction).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({
				type: "ApprovalDecision",
				params: { approvalId: "a1", contentHash: "hash-42", decision },
			}),
		);
		expect(await screen.findByText(outcome)).toBeInTheDocument();
		expect(container.querySelector(".ts-approval-card__outcome svg")).not.toBeNull();
		for (const name of ["Allow", "Deny"]) {
			expect(screen.getByRole("button", { name })).toBeDisabled();
			fireEvent.click(screen.getByRole("button", { name }));
		}
		expect(onAction).toHaveBeenCalledOnce();
	});
	it.each(["approve", "reject"] as const)("shows accepted %s after a useChat veto", async (decision) => {
		let allow = false;
		const transport = vi.fn(async function* () {
			yield "Recorded";
		});
		function Example() {
			const chat = useChat({ endpoint: "/chat", transport, onAction: () => allow });
			return (
				<ChatReply
					reply={'```openui\nroot = ApprovalCard("a1", "refund", "Refund", "hash-42")\n```'}
					onAction={(event, id) => chat.act(event, id)}
					locked={(id) => chat.locked.has(id)}
					isStreaming={chat.busy}
				/>
			);
		}
		render(<Example />);
		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		await waitFor(() => expect(screen.getByRole("button", { name: "Decline" })).toBeEnabled());
		expect(screen.queryByText("Approved")).toBeNull();
		expect(transport).not.toHaveBeenCalled();
		allow = true;
		fireEvent.click(screen.getByRole("button", { name: decision === "approve" ? "Approve" : "Decline" }));
		expect(await screen.findByText(decision === "approve" ? "Approved" : "Declined")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Approve" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Decline" })).toBeDisabled();
		expect(transport).toHaveBeenCalledOnce();
	});
	it("blocks opposing decisions during asynchronous acceptance and recovers from rejection", async () => {
		let settle!: (accepted: boolean) => void;
		const onAction = vi.fn(
			() =>
				new Promise<boolean>((resolve) => {
					settle = resolve;
				}),
		);
		const stream = 'root = ApprovalCard("a1", "refund", "Refund", "hash-42")';
		const { rerender } = render(<TensquadsRenderer stream={stream} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		expect(screen.getByRole("button", { name: "Decline" })).toBeDisabled();
		fireEvent.click(screen.getByRole("button", { name: "Decline" }));
		expect(onAction).toHaveBeenCalledOnce();
		await act(async () => settle(false));
		expect(screen.getByRole("button", { name: "Decline" })).toBeEnabled();
		rerender(<TensquadsRenderer stream={stream} onAction={() => Promise.reject(new Error("Veto"))} />);
		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		await waitFor(() => expect(screen.getByRole("button", { name: "Decline" })).toBeEnabled());
		expect(screen.queryByText("Approved")).toBeNull();
		rerender(<TensquadsRenderer stream={stream} onAction={onAction} />);
		fireEvent.click(screen.getByRole("button", { name: "Decline" }));
		await act(async () => settle(true));
		expect(screen.getByText("Declined")).toBeInTheDocument();
	});

	it("restores a host decision and formats millionths", () => {
		render(<ApprovalCard request={request} decision="reject" />);
		expect(screen.getByText("Declined")).toBeTruthy();
		expect(screen.getByText("Limit $20.00")).toBeTruthy();
		expect(formatMillionths(0, "en")).toBe("$0.00");
		expect(formatMillionths(1_250_000, "en")).toBe("$1.25");
		expect(formatMillionths(1_000_000_000, "en")).toBe("$1,000.00");
		expect(formatMillionths(20_000_000, "ar")).toContain("٢٠٫٠٠");
	});
	it("preserves locale and copy positions when appending rule labels", () => {
		const stream =
			'root = ApprovalCard("a1", "refund", "Refund", "hash-42", "daily_limit", null, {}, "ar", {approve: "Allow"}, {daily_limit: "Daily refund limit"})';
		render(<TensquadsRenderer stream={stream} locale="ar" />);
		expect(screen.getByRole("button", { name: "Allow" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "رفض" })).toBeEnabled();
		expect(screen.getByText("Daily refund limit")).toBeInTheDocument();
	});

	it("hides raw rule ids and shows a supplied label and limit", () => {
		const { rerender } = render(<ApprovalCard request={request} />);
		expect(screen.queryByText("daily_limit")).toBeNull();
		expect(screen.getByText("Limit $20.00")).toBeInTheDocument();
		rerender(<ApprovalCard request={request} ruleLabels={{ daily_limit: "Daily refund limit" }} />);
		expect(screen.getByText("Daily refund limit $20.00")).toBeInTheDocument();
		expect(screen.queryByText(/Limit \$20\.00/)).toBeNull();
	});

	it("shows risk badges, keeps one solid button, and hides Always allow on high risk", () => {
		const { container, rerender } = render(
			<ApprovalCard
				request={request}
				risk="medium"
				allowAlways
				alwaysAllowHint="Creates a standing rule."
				actionLabels={{ refund: "Refund" }}
			/>,
		);
		expect(screen.getByText("Medium risk")).toHaveClass("ts-badge--warning");
		expect(screen.getByRole("button", { name: "Allow once" })).toHaveClass("ts-button--solid");
		expect(screen.getByRole("button", { name: "Always allow" })).toHaveClass("ts-button--soft");
		expect(screen.getByRole("button", { name: "Deny" })).toHaveClass("ts-button--outline");
		expect(container.querySelectorAll(".ts-button--solid")).toHaveLength(1);
		expect(screen.getByText("Creates a standing rule.")).toBeInTheDocument();

		rerender(
			<ApprovalCard
				request={request}
				risk="high"
				allowAlways
				alwaysAllowHint="Creates a standing rule."
				actionLabels={{ refund: "Refund" }}
			/>,
		);
		expect(screen.getByText("High risk")).toHaveClass("ts-badge--danger");
		expect(container.querySelector(".ts-approval-card")).toHaveAttribute("data-risk", "high");
		expect(screen.queryByRole("button", { name: "Always allow" })).toBeNull();
		expect(screen.queryByText("Creates a standing rule.")).toBeNull();
		expect(container.querySelectorAll(".ts-button--solid")).toHaveLength(1);

		rerender(<ApprovalCard request={request} risk="low" allowAlways actionLabels={{ refund: "Refund" }} />);
		expect(screen.getByText("Low risk")).toHaveClass("ts-badge--default");
		expect(screen.getByRole("button", { name: "Always allow" })).toBeEnabled();
	});

	it("reports once and always scopes without changing the platform command shape", async () => {
		const onDecision = vi.fn();
		const { container } = render(
			<ApprovalCard request={request} risk="medium" allowAlways onDecision={onDecision} />,
		);
		fireEvent.click(screen.getByRole("button", { name: "Always allow" }));
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			{
				type: "ApprovalDecision",
				approvalId: "a1",
				contentHash: "hash-42",
				decision: "approve",
			},
			{ scope: "always" },
		);
		expect(await screen.findByText("Always allowed · rule saved")).toBeInTheDocument();
		const outcome = container.querySelector(".ts-approval-card__outcome");
		expect(outcome).toHaveClass("ts-motion-mark");
		expect(outcome).toHaveAttribute("data-ts-play", "");
		expect(outcome?.querySelector("path[data-ts-stroke][pathLength='1']")).not.toBeNull();
		expect(screen.getByRole("button", { name: "Allow once" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Always allow" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Deny" })).toBeDisabled();
	});

	it("restores controlled decisionScope and adds D31 person-confirmation attributes", () => {
		render(
			<ApprovalCard
				request={request}
				risk="low"
				allowAlways
				decision="approve"
				decisionScope="always"
				actionLabels={{ refund: "Refund" }}
			/>,
		);
		expect(screen.getByText("Always allowed · rule saved")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Allow once" })).toHaveAttribute(
			"data-agent-confirm",
			"Approve Refund ($42.00), Task task-42",
		);
		expect(screen.getByRole("button", { name: "Always allow" })).toHaveAttribute(
			"data-agent-confirm",
			"Always allow Refund ($42.00), Task task-42",
		);
		expect(screen.getByRole("button", { name: "Deny" })).toHaveAttribute(
			"data-agent-confirm",
			"Decline Refund ($42.00), Task task-42",
		);
	});

	it("renders deterministic countdown, urgent state, and expired lock from host now", () => {
		const onDecision = vi.fn();
		const base = Date.parse("2026-12-01T12:00:00.000Z");
		const expiresAt = "2026-12-01T12:14:32.000Z";
		const { container, rerender } = render(
			<ApprovalCard request={request} risk="medium" expiresAt={expiresAt} now={base} onDecision={onDecision} />,
		);
		const expiry = container.querySelector(".ts-approval-card__expiry");
		expect(expiry).toHaveAttribute("data-state", "active");
		expect(expiry).toHaveTextContent("Expires in 14:32");

		rerender(
			<ApprovalCard
				request={request}
				risk="high"
				expiresAt={expiresAt}
				now={Date.parse("2026-12-01T12:12:47.000Z")}
				onDecision={onDecision}
			/>,
		);
		expect(container.querySelector(".ts-approval-card__expiry")).toHaveAttribute("data-state", "urgent");
		expect(container.querySelector(".ts-approval-card__expiry")).toHaveTextContent("Expires in 01:45");

		rerender(
			<ApprovalCard
				request={request}
				risk="medium"
				expiresAt={expiresAt}
				now={Date.parse("2026-12-01T12:14:32.000Z")}
				onDecision={onDecision}
			/>,
		);
		expect(container.querySelector(".ts-approval-card__expiry")).toHaveAttribute("data-state", "expired");
		expect(screen.getByText("Expired · action canceled")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Allow once" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Deny" })).toBeDisabled();
		fireEvent.click(screen.getByRole("button", { name: "Allow once" }));
		expect(onDecision).not.toHaveBeenCalled();
	});

	it.each([
		["React", "Allow once"],
		["React", "Always allow"],
		["React", "Deny"],
		["OpenUI", "Allow once"],
		["OpenUI", "Always allow"],
		["OpenUI", "Deny"],
	] as const)("blocks %s %s after expiry before the next tick", (mode, button) => {
		vi.useFakeTimers();
		try {
			vi.setSystemTime(new Date("2026-12-01T12:00:00.000Z"));
			const onDecision = vi.fn();
			const expiresAt = "2026-12-01T12:00:00.500Z";
			render(
				mode === "React" ? (
					<ApprovalCard request={request} expiresAt={expiresAt} allowAlways onDecision={onDecision} />
				) : (
					<TensquadsRenderer
						stream={`root = ApprovalCard("a1", "refund", "Refund", "hash-42", null, null, {}, "en", {}, {}, null, null, null, "medium", "${expiresAt}", true)`}
						onAction={onDecision}
					/>
				),
			);
			act(() => {
				vi.advanceTimersByTime(750);
			});
			expect(screen.getByRole("button", { name: button })).toBeEnabled();
			fireEvent.click(screen.getByRole("button", { name: button }));
			expect(onDecision).not.toHaveBeenCalled();
			expect(screen.getByText("Expired · action canceled")).toBeInTheDocument();
			for (const name of ["Allow once", "Always allow", "Deny"]) {
				expect(screen.getByRole("button", { name })).toBeDisabled();
			}
		} finally {
			vi.useRealTimers();
		}
	});

	it.each(["2026-12-01T12:00:00.000Z", Date.parse("2026-12-01T12:00:00.000Z"), new Date("2026-12-01T12:00:00.000Z")])(
		"uses host now %s when deciding despite an expired wall clock",
		async (now) => {
			const onDecision = vi.fn();
			const clock = vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-01T12:00:00.750Z"));
			try {
				render(
					<ApprovalCard
						request={request}
						expiresAt="2026-12-01T12:00:00.500Z"
						now={now}
						onDecision={onDecision}
					/>,
				);
				fireEvent.click(screen.getByRole("button", { name: "Allow once" }));
				expect(onDecision).toHaveBeenCalledExactlyOnceWith(
					{ type: "ApprovalDecision", approvalId: "a1", contentHash: "hash-42", decision: "approve" },
					{ scope: "once" },
				);
				expect(await screen.findByText("Allowed once")).toBeInTheDocument();
			} finally {
				clock.mockRestore();
			}
		},
	);

	it("ticks countdown in an effect when now is omitted and locks on expiry", () => {
		vi.useFakeTimers();
		try {
			vi.setSystemTime(new Date("2026-12-01T12:00:00.000Z"));
			const { container } = render(
				<ApprovalCard request={request} risk="medium" expiresAt="2026-12-01T12:00:03.000Z" />,
			);
			expect(container.querySelector(".ts-approval-card__expiry")).toHaveAttribute("data-state", "urgent");
			expect(container.querySelector(".ts-approval-card__expiry")).toHaveTextContent("Expires in 00:03");

			act(() => {
				vi.advanceTimersByTime(3000);
			});
			expect(container.querySelector(".ts-approval-card__expiry")).toHaveAttribute("data-state", "expired");
			expect(screen.getByText("Expired · action canceled")).toBeInTheDocument();
			expect(screen.getByRole("button", { name: "Allow once" })).toBeDisabled();
		} finally {
			vi.useRealTimers();
		}
	});

	it("localizes risk, expiry digits, and outcomes in Arabic", async () => {
		const { container } = render(
			<ApprovalCard
				request={request}
				locale="ar"
				risk="medium"
				allowAlways
				expiresAt="2026-12-01T12:14:32.000Z"
				now="2026-12-01T12:00:00.000Z"
			/>,
		);
		expect(screen.getByText("مخاطرة متوسطة")).toBeInTheDocument();
		expect(container.querySelector(".ts-approval-card__expiry")).toHaveTextContent("تنتهي خلال ١٤:٣٢");
		fireEvent.click(screen.getByRole("button", { name: "السماح دائمًا" }));
		expect(await screen.findByText("مسموح دائمًا · حُفظت القاعدة")).toBeInTheDocument();
	});

	it("streams upgraded props through OpenUI and reports scope in action params", async () => {
		const onAction = vi.fn();
		const stream =
			'root = ApprovalCard("a1", "refund", "Refund order 42", "hash-42", "daily_limit", 20000000, {refund: "Refund"}, "en", {}, {}, 42000000, "support-bot", "task-42", "medium", null, true, "Saves a rule")';
		render(<TensquadsRenderer stream={stream} onAction={onAction} />);
		expect(screen.getByText("Medium risk")).toBeInTheDocument();
		expect(screen.getByText("Saves a rule")).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Always allow" }));
		expect(onAction).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({
				type: "ApprovalDecision",
				humanFriendlyMessage: "Always allow: Refund",
				params: { approvalId: "a1", contentHash: "hash-42", decision: "approve", scope: "always" },
			}),
		);
		expect(await screen.findByText("Always allowed · rule saved")).toBeInTheDocument();
	});
});
