import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { AvatarStack } from "./AvatarStack.js";
import "./AvatarStack.openui.js";

afterEach(cleanup);

const members = [
	{ id: "moe", alt: "Moe Ghashim", initials: "MG", presence: "online" as const },
	{ id: "yousef", alt: "Yousef Nasser", initials: "YN", presence: "online" as const },
	{ id: "petra", alt: "Petra", squadmate: "petra" as const, state: "idle" as const, presence: "away" as const },
	{ id: "pisa", alt: "Pisa", squadmate: "pisa" as const, state: "running" as const, presence: "offline" as const },
];

describe("AvatarStack", () => {
	it.each(["en", "ar"] as const)("defaults every member's presence and applies max in %s", (locale) => {
		const { container } = render(
			<AvatarStack
				items={[
					{ id: "moe", initials: "MG" },
					{ id: "yousef", initials: "YN" },
				]}
				max={1}
				overflow={2}
				size="sm"
				locale={locale}
				dir={locale === "ar" ? "rtl" : "ltr"}
			/>,
		);
		expect(screen.getByText("MG")).toBeInTheDocument();
		expect(screen.queryByText("YN")).not.toBeInTheDocument();
		expect(screen.getByText(locale === "ar" ? "متصل" : "Online")).toBeInTheDocument();
		expect(screen.getByText(locale === "ar" ? "٣ آخرون" : "3 more")).toBeInTheDocument();
		expect(container.querySelector('[data-slot="avatar"]')).toHaveAttribute("data-size", "sm");
	});

	it("renders avatars with presence dots and computes overflow from max", () => {
		render(<AvatarStack items={members} max={2} aria-label="Team" />);
		expect(document.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2);
		expect(document.querySelectorAll(".ts-avatar__presence")).toHaveLength(2);
		const overflow = document.querySelector('[data-slot="avatar-stack-overflow"]');
		expect(overflow).toHaveTextContent("+2");
		expect(screen.getByText("2 more")).toBeInTheDocument();
	});

	it("formats overflow in Arabic-Indic digits and localizes labels", () => {
		render(<AvatarStack items={members.slice(0, 2)} overflow={3} locale="ar" size="sm" />);
		const overflow = document.querySelector('[data-slot="avatar-stack-overflow"]');
		expect(overflow).toHaveTextContent("+٣");
		expect(screen.getByText("٣ آخرون")).toBeInTheDocument();
		expect(screen.getAllByText("متصل")).toHaveLength(2);
	});

	it("renders OpenUI AvatarStack in English and Arabic", () => {
		const en = render(
			<TensquadsRenderer
				stream={
					'root = AvatarStack("Online members", [{id: "moe", alt: "Moe Ghashim", initials: "MG", presence: "online"}], 1, 2, "md")'
				}
				locale="en"
			/>,
		);
		expect(en.getByText("+2")).toBeInTheDocument();
		en.unmount();

		const ar = render(
			<TensquadsRenderer
				stream={
					'root = AvatarStack("الأعضاء المتصلون", [{id: "moe", alt: "مو", initials: "مو", presence: "online"}], 1, 2, "md")'
				}
				locale="ar"
			/>,
		);
		expect(ar.getByText("+٢")).toBeInTheDocument();
	});
});
