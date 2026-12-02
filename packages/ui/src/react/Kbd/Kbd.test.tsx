import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Kbd, KbdGroup } from "./Kbd.js";

afterEach(cleanup);

describe("Kbd", () => {
	it("renders a semantic kbd element isolated as LTR", () => {
		const { container } = render(<Kbd>Esc</Kbd>);
		const kbd = container.querySelector("kbd[data-slot='kbd']");
		expect(kbd).not.toBeNull();
		expect(kbd).toHaveAttribute("dir", "ltr");
		const bdi = kbd?.querySelector("bdi[dir='ltr']");
		expect(bdi).not.toBeNull();
		expect(bdi).toHaveTextContent("Esc");
	});

	it("groups key combinations in LTR order inside RTL context", () => {
		const { container } = render(
			<div dir="rtl">
				<KbdGroup aria-label="Search orders">
					<Kbd>⌘</Kbd>
					<Kbd>K</Kbd>
				</KbdGroup>
			</div>,
		);
		const group = container.querySelector("[data-slot='kbd-group']");
		expect(group).toHaveAttribute("dir", "ltr");
		expect(group?.querySelectorAll("kbd")).toHaveLength(2);
		expect(screen.getByText("⌘")).toBeInTheDocument();
		expect(screen.getByText("K")).toBeInTheDocument();
	});

	it.each(["en", "ar"] as const)("renders the %s OpenUI fixture", (locale) => {
		const fixture = readFileSync(resolve(import.meta.dirname, `Kbd.fixture.${locale}.txt`), "utf8");
		const { container } = render(<TensquadsRenderer stream={fixture} locale={locale} />);
		const group = container.querySelector("[data-slot='kbd-group']");
		expect(group).toHaveAttribute("dir", "ltr");
		expect(group?.querySelectorAll("kbd")).toHaveLength(2);
	});
});
