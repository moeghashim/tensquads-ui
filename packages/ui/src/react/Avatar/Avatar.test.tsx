import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Avatar, AvatarFallback, AvatarImage } from "./Avatar.js";
import "./Avatar.openui.js";

afterEach(cleanup);

const IMPLICIT_ROLE_TAGS = new Set([
	"A",
	"BUTTON",
	"IMG",
	"INPUT",
	"SELECT",
	"TEXTAREA",
	"NAV",
	"MAIN",
	"SECTION",
	"ARTICLE",
	"ASIDE",
	"HEADER",
	"FOOTER",
	"FORM",
	"TABLE",
]);

function expectNoAriaLabelWithoutRole(container: HTMLElement) {
	for (const el of container.querySelectorAll("[aria-label]")) {
		const hasExplicitRole = Boolean(el.getAttribute("role")?.trim());
		const hasImplicitRole = IMPLICIT_ROLE_TAGS.has(el.tagName);
		expect(
			hasExplicitRole || hasImplicitRole,
			`Element <${el.tagName.toLowerCase()}> carries aria-label="${el.getAttribute("aria-label")}" without a role`,
		).toBe(true);
	}
}

describe("Avatar", () => {
	it("renders initials with alt as a single named img and presence label", () => {
		const { container } = render(<Avatar initials="MG" alt="Moe Ghashim" presence="online" />);
		expect(screen.getAllByRole("img")).toHaveLength(1);
		expect(screen.getByRole("img", { name: "Moe Ghashim, Online" })).toBeInTheDocument();
		expect(screen.getByText("MG")).toHaveAttribute("aria-hidden", "true");
		const root = document.querySelector('[data-slot="avatar"]');
		expect(root).toHaveAttribute("data-size", "md");
		expect(root).toHaveAttribute("data-presence", "online");
		expectNoAriaLabelWithoutRole(container);
	});

	it.each(["en", "ar"] as const)("announces image presence and custom presence in %s", (locale) => {
		const { rerender } = render(<Avatar src="/moe.png" alt="Moe" presence="online" locale={locale} />);
		expect(screen.getByRole("img", { name: locale === "ar" ? "Moe، متصل" : "Moe, Online" })).toBeInTheDocument();
		rerender(<Avatar initials="MG" alt="Moe" presence="away" presenceLabel="In a meeting" locale={locale} />);
		expect(
			screen.getByRole("img", { name: locale === "ar" ? "Moe، In a meeting" : "Moe, In a meeting" }),
		).toBeInTheDocument();
		expect(screen.getAllByRole("img")).toHaveLength(1);
	});

	it("renders initials without alt using initials as the single accessible name", () => {
		const { container } = render(<Avatar initials="MG" />);
		expect(screen.getAllByRole("img")).toHaveLength(1);
		expect(screen.getByRole("img", { name: "MG" })).toBeInTheDocument();
		expectNoAriaLabelWithoutRole(container);
	});

	it("renders image with alt as a single named img before and after load", () => {
		const { container } = render(<Avatar src="https://example.com/moe.png" alt="Moe Ghashim" initials="MG" />);
		expect(screen.getAllByRole("img")).toHaveLength(1);
		expect(screen.getByRole("img", { name: "Moe Ghashim" })).toBeInTheDocument();
		expectNoAriaLabelWithoutRole(container);

		const img = document.querySelector('[data-slot="avatar-image"]') as HTMLImageElement;
		expect(img).toHaveAttribute("alt", "");
		fireEvent.load(img);
		expect(screen.getAllByRole("img")).toHaveLength(1);
		expect(screen.getByRole("img", { name: "Moe Ghashim" })).toBeInTheDocument();
		expectNoAriaLabelWithoutRole(container);
	});

	it("renders localized Arabic presence labels and Squadmate as a single named img", () => {
		const { container } = render(<Avatar squadmate="petra" state="running" locale="ar" size="lg" presence="away" />);
		expect(screen.getAllByRole("img")).toHaveLength(1);
		const img = screen.getByRole("img", { name: "بترا، قيد العمل، بعيد" });
		expect(img).toBeInTheDocument();
		const root = document.querySelector('[data-slot="avatar"]');
		expect(root).toBe(img);
		expect(root).toHaveAttribute("data-size", "lg");
		expect(root).toHaveAttribute("role", "img");
		expect(root).toHaveAttribute("aria-label", "بترا، قيد العمل، بعيد");
		expect(document.querySelector(".ts-avatar__mate")).toHaveAttribute("aria-hidden", "true");
		expectNoAriaLabelWithoutRole(container);
	});

	it("never sets aria-label on a roleless root when children are passed without a role", () => {
		const { container } = render(
			<Avatar aria-label="Custom label">
				<AvatarFallback>YN</AvatarFallback>
			</Avatar>,
		);
		const root = document.querySelector('[data-slot="avatar"]');
		expect(root).not.toHaveAttribute("role");
		expect(root).not.toHaveAttribute("aria-label");
		expectNoAriaLabelWithoutRole(container);
	});

	it("supports UI SDK compound parts and forwards loading status changes", () => {
		const onStatus = vi.fn();
		const { container } = render(
			<Avatar onLoadingStatusChange={onStatus} size="sm" presence="offline" presenceLabel="Offline now">
				<AvatarImage src="https://example.com/avatar.png" alt="Yousef Nasser" />
				<AvatarFallback>YN</AvatarFallback>
			</Avatar>,
		);
		const root = document.querySelector('[data-slot="avatar"]');
		expect(root).not.toHaveAttribute("role");
		expect(root).not.toHaveAttribute("aria-label");
		const img = document.querySelector('[data-slot="avatar-image"]') as HTMLImageElement;
		expect(img).toBeInTheDocument();
		fireEvent.load(img);
		expect(onStatus).toHaveBeenCalledWith("loaded", expect.objectContaining({ reason: "image-load" }));
		expect(screen.getAllByRole("img")).toHaveLength(1);
		expect(screen.getByRole("img", { name: "Yousef Nasser" })).toBeInTheDocument();
		expect(screen.getByText("Offline now")).toBeInTheDocument();
		expectNoAriaLabelWithoutRole(container);
	});

	it("supports interactive rendering through UI SDK render prop", () => {
		const onClick = vi.fn();
		const { container } = render(
			<Avatar render={<button type="button" aria-label="Open profile" />} onClick={onClick} initials="MG" />,
		);
		const button = screen.getByRole("button", { name: "Open profile" });
		expect(screen.queryByRole("img")).not.toBeInTheDocument();
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledOnce();
		expectNoAriaLabelWithoutRole(container);
	});

	it("omits role and aria-label when aria-hidden is set", () => {
		const { container, rerender } = render(<Avatar aria-hidden="true" initials="MG" alt="Moe Ghashim" />);
		expect(screen.queryByRole("img")).not.toBeInTheDocument();
		const root = document.querySelector('[data-slot="avatar"]');
		expect(root).toHaveAttribute("aria-hidden", "true");
		expect(root).not.toHaveAttribute("role");
		expect(root).not.toHaveAttribute("aria-label");
		expectNoAriaLabelWithoutRole(container);

		rerender(<Avatar aria-hidden squadmate="petra" state="running" />);
		expect(screen.queryByRole("img")).not.toBeInTheDocument();
		expectNoAriaLabelWithoutRole(container);
	});

	it("renders OpenUI Avatar in English and Arabic", () => {
		const en = render(
			<TensquadsRenderer
				stream={'root = Avatar("Petra", null, "PT", "petra", "running", "lg", "online")'}
				locale="en"
			/>,
		);
		expect(en.getAllByRole("img")).toHaveLength(1);
		expect(en.getByRole("img", { name: "Petra, Running skill, Online" })).toBeInTheDocument();
		expectNoAriaLabelWithoutRole(en.container);
		en.unmount();

		const ar = render(
			<TensquadsRenderer
				stream={'root = Avatar("بترا", null, "بت", "petra", "running", "lg", "online")'}
				locale="ar"
			/>,
		);
		expect(ar.getAllByRole("img")).toHaveLength(1);
		expect(ar.getByRole("img", { name: "بترا، قيد العمل، متصل" })).toBeInTheDocument();
		expectNoAriaLabelWithoutRole(ar.container);
	});
});
