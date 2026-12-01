import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Avatar, AvatarFallback, AvatarImage } from "./Avatar.js";
import "./Avatar.openui.js";

afterEach(cleanup);

describe("Avatar", () => {
	it("renders initials with an accessible name and presence label", () => {
		render(<Avatar initials="MG" alt="Moe Ghashim" presence="online" />);
		expect(screen.getByText("MG")).toHaveAttribute("aria-hidden", "true");
		expect(screen.getByText("Moe Ghashim")).toBeInTheDocument();
		expect(screen.getByText("Online")).toBeInTheDocument();
		const root = document.querySelector('[data-slot="avatar"]');
		expect(root).toHaveAttribute("data-size", "md");
		expect(root).toHaveAttribute("data-presence", "online");
	});

	it("renders localized Arabic presence labels and Squadmate", () => {
		render(<Avatar squadmate="petra" state="running" locale="ar" size="lg" presence="away" />);
		expect(screen.getByRole("img", { name: "بترا، قيد العمل" })).toBeInTheDocument();
		expect(screen.getByText("بعيد")).toBeInTheDocument();
		expect(document.querySelector('[data-slot="avatar"]')).toHaveAttribute("data-size", "lg");
	});

	it("supports UI SDK compound parts and forwards loading status changes", () => {
		const onStatus = vi.fn();
		render(
			<Avatar onLoadingStatusChange={onStatus} size="sm" presence="offline" presenceLabel="Offline now">
				<AvatarImage src="https://example.com/avatar.png" alt="Yousef Nasser" />
				<AvatarFallback>YN</AvatarFallback>
			</Avatar>,
		);
		const img = document.querySelector('[data-slot="avatar-image"]') as HTMLImageElement;
		expect(img).toBeInTheDocument();
		fireEvent.load(img);
		expect(onStatus).toHaveBeenCalledWith("loaded", expect.objectContaining({ reason: "image-load" }));
		expect(screen.getByText("Offline now")).toBeInTheDocument();
	});

	it("supports interactive rendering through UI SDK render prop", () => {
		const onClick = vi.fn();
		render(<Avatar render={<button type="button" aria-label="Open profile" />} onClick={onClick} initials="MG" />);
		const button = screen.getByRole("button", { name: "Open profile" });
		fireEvent.click(button);
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("renders OpenUI Avatar in English and Arabic", () => {
		const en = render(
			<TensquadsRenderer
				stream={'root = Avatar("Petra", null, "PT", "petra", "running", "lg", "online")'}
				locale="en"
			/>,
		);
		expect(en.getByRole("img", { name: "Petra, Running skill" })).toBeInTheDocument();
		expect(en.getByText("Online")).toBeInTheDocument();
		en.unmount();

		const ar = render(
			<TensquadsRenderer
				stream={'root = Avatar("بترا", null, "بت", "petra", "running", "lg", "online")'}
				locale="ar"
			/>,
		);
		expect(ar.getByRole("img", { name: "بترا، قيد العمل" })).toBeInTheDocument();
		expect(ar.getByText("متصل")).toBeInTheDocument();
	});
});
