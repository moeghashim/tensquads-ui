import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AGENT_ROLE_TO_SLUG, AGENT_SLUG_TO_ROLE, AgentRoleSchema, type AgentState } from "../../schemas/index.js";
import {
	AGENT_LOOP_STATES,
	SQUADMATE_CSS,
	SQUADMATE_PARTS,
	SQUADMATES,
	Squadmate,
	squadmateMarkup,
	UnknownSquadmateError,
	UnknownSquadmateStateError,
} from "../../squadmates/index.js";
import { squadmateAccessibleName } from "./Squadmate.js";

const golden = JSON.parse(
	readFileSync(join(process.cwd(), "packages/ui/src/squadmates/markup.golden.json"), "utf8"),
) as Record<string, string>;

const motionCss = readFileSync(join(process.cwd(), "packages/ui/src/styles/squadmate-motion.css"), "utf8");

describe("squadmate source behavior", () => {
	it("preserves the roster and role-to-slug mapping", () => {
		expect(AgentRoleSchema.options).toHaveLength(13);
		expect(SQUADMATES).toHaveLength(13);
		expect(AGENT_ROLE_TO_SLUG.master).toBe("petra");
		expect(AGENT_SLUG_TO_ROLE.petra).toBe("master");
		expect(SQUADMATES.map((mate) => mate.name)).toContain("Petra");
	});

	it("keeps deprecated SVG exports and matches the golden file for every agent and state", () => {
		expect(SQUADMATE_PARTS).toHaveLength(9);
		expect(SQUADMATE_CSS).toContain("sm-blink");
		for (const mate of SQUADMATES) {
			for (const state of ["idle", ...AGENT_LOOP_STATES.map(({ id }) => id)]) {
				expect(squadmateMarkup(mate.id, state, 64), `${mate.id}:${state}`).toBe(golden[`${mate.id}:${state}`]);
			}
		}
	});

	it("preserves errors and sizing on deprecated squadmateMarkup", () => {
		expect(() => squadmateMarkup("missing", "idle", 64)).toThrow(UnknownSquadmateError);
		expect(() => squadmateMarkup("orders", "asleep", 64)).toThrow(UnknownSquadmateStateError);
		expect(squadmateMarkup("support", "idle", 24)).toContain('width="24" height="24"');
	});
});

describe("Squadmate portrait image", () => {
	it("renders the full cut-out portrait at 64 px and up with 1x/2x srcSet and accessible name", () => {
		const { container } = render(<Squadmate agent="petra" state="planning" locale="en" size={64} />);
		const image = screen.getByRole("img", { name: "Petra, Planning" });
		expect(image.tagName).toBe("IMG");
		expect(image).toHaveAttribute("width", "64");
		expect(image).toHaveAttribute("height", "64");
		expect(image.getAttribute("src")).toMatch(/petra-full-160\.webp$/);
		expect(image.getAttribute("srcset")).toMatch(/petra-full-160\.webp 1x, .*petra-full-320\.webp 2x$/);
		expect(image).not.toHaveAttribute("tabindex");
		expect(image).not.toHaveAttribute("role", "button");
		expect(container.querySelector("button, a, input, [tabindex]")).toBeNull();

		const root = container.querySelector(".ts-squadmate");
		expect(root).toHaveAttribute("data-crop", "full");
		expect(root).not.toHaveAttribute("data-bust");
		expect(root).not.toHaveAttribute("data-small");
		expect(root).not.toHaveAttribute("data-animated");
		expect(root).toHaveAttribute("data-state", "planning");
		expect(root).toHaveAttribute("data-size", "64");
	});

	it("renders the bust crop below 64 px and marks sizes 24 px and below as small", () => {
		const { container, rerender } = render(<Squadmate agent="kyoto" state="running" size={63} />);
		let root = container.querySelector(".ts-squadmate");
		let image = screen.getByRole("img", { name: "Kyoto, Running skill" });
		expect(root).toHaveAttribute("data-crop", "bust");
		expect(root).toHaveAttribute("data-bust", "");
		expect(root).not.toHaveAttribute("data-small");
		expect(image).toHaveAttribute("width", "63");
		expect(image).toHaveAttribute("height", "63");
		expect(image.getAttribute("src")).toMatch(/kyoto-bust-64\.webp$/);
		expect(image.getAttribute("srcset")).toMatch(/kyoto-bust-64\.webp 1x, .*kyoto-bust-128\.webp 2x$/);

		rerender(<Squadmate agent="kyoto" state="running" size={24} />);
		root = container.querySelector(".ts-squadmate");
		image = screen.getByRole("img", { name: "Kyoto, Running skill" });
		expect(root).toHaveAttribute("data-crop", "bust");
		expect(root).toHaveAttribute("data-bust", "");
		expect(root).toHaveAttribute("data-small", "");
		expect(image).toHaveAttribute("width", "24");
		expect(image).toHaveAttribute("height", "24");
	});

	it("renders the matching state badge for badge states and omits it otherwise", () => {
		const badged: readonly AgentState[] = ["escalated", "blocked", "done", "planning", "dropped"];
		const unbadged: readonly AgentState[] = ["idle", "waiting", "running", "checking", "sentback"];

		for (const state of badged) {
			const { container, unmount } = render(<Squadmate agent="petra" state={state} size={48} />);
			const badge = container.querySelector(`[data-badge="${state}"]`);
			expect(badge, `badge for ${state}`).not.toBeNull();
			expect(badge).toHaveAttribute("aria-hidden", "true");
			expect(badge?.querySelector("svg")).not.toBeNull();
			if (state === "escalated") {
				expect(badge?.querySelector(".ts-squadmate__ring")).toBeNull();
			}
			unmount();
		}

		for (const state of unbadged) {
			const { container, unmount } = render(<Squadmate agent="petra" state={state} size={48} />);
			expect(container.querySelector("[data-badge]"), `no badge for ${state}`).toBeNull();
			unmount();
		}
	});

	it("adds the escalated pulse ring only when animated", () => {
		const { container } = render(<Squadmate agent="petra" state="escalated" size={64} animated />);
		expect(container.querySelector('[data-badge="escalated"] .ts-squadmate__ring')).not.toBeNull();
	});

	it("restarts motion on state change and preserves the node when only locale changes", () => {
		const { container, rerender } = render(<Squadmate agent="petra" state="planning" animated />);
		const initialRoot = container.querySelector(".ts-squadmate");
		expect(initialRoot).toHaveAttribute("data-animated", "");
		expect(initialRoot).toHaveAttribute("data-state", "planning");

		rerender(<Squadmate agent="petra" state="planning" locale="ar" animated />);
		expect(container.querySelector(".ts-squadmate")).toBe(initialRoot);
		expect(screen.getByRole("img", { name: "بترا، تخطيط" })).toBeInTheDocument();

		rerender(<Squadmate agent="petra" state="done" locale="ar" animated />);
		const nextRoot = container.querySelector(".ts-squadmate");
		expect(nextRoot).not.toBe(initialRoot);
		expect(nextRoot).toHaveAttribute("data-state", "done");
		expect(nextRoot).toHaveAttribute("data-animated", "");
		expect(screen.getByRole("img", { name: "بترا، تم" })).toBeInTheDocument();
	});

	it("renders distinct accessible names in SSR and in sibling instances", () => {
		const pair = (
			<>
				<Squadmate agent="petra" state="planning" animated />
				<Squadmate agent="pisa" state="running" animated />
			</>
		);
		const { container } = render(pair);
		expect(within(container).getByRole("img", { name: "Petra, Planning" })).toBeInTheDocument();
		expect(within(container).getByRole("img", { name: "Pisa, Running skill" })).toBeInTheDocument();
		expect(renderToString(pair)).toContain('alt="Petra, Planning"');
		expect(renderToString(pair)).toContain('alt="Pisa, Running skill"');
	});

	it("defines Done once, reduced motion, and badge-only motion at 24 px and below in CSS", () => {
		expect(motionCss).toMatch(/\[data-state="done"\][\s\S]*?ts-sm-done 0\.9s var\(--ts-ease-pop\) both/);
		expect(motionCss).not.toMatch(/ts-sm-done[^\n]*infinite/);
		expect(motionCss).toContain("[data-animated][data-small] .ts-squadmate__motion");
		expect(motionCss).toContain("prefers-reduced-motion: reduce");
		expect(motionCss).toContain("[data-ts-motion-reduced]");
		expect(motionCss).not.toContain(".sm-all");
		expect(motionCss).not.toContain(".sm-blink");
	});

	it("uses the website's Arabic name and available state copy", () => {
		render(<Squadmate agent="petra" state="planning" locale="ar" />);
		expect(screen.getByRole("img", { name: "بترا، تخطيط" })).toBeInTheDocument();
	});

	it("names every state using roster English and the D18 Arabic labels", () => {
		const states = [
			["blocked", "Blocked", "معلّق"],
			["checking", "Checking", "قيد التحقق"],
			["done", "Done", "تم"],
			["dropped", "Dropped", "أُلغي"],
			["escalated", "Escalated", "بانتظار قرارك"],
			["idle", "Idle", "في استراحة"],
			["planning", "Planning", "تخطيط"],
			["running", "Running skill", "قيد العمل"],
			["sentback", "Sent back", "إعادة للتعديل"],
			["waiting", "Waiting", "بانتظارك"],
		] as const;
		for (const [state, english, arabic] of states) {
			expect(squadmateAccessibleName("machu", state, "en")).toBe(`Machu, ${english}`);
			expect(squadmateAccessibleName("machu", state, "ar")).toBe(`ماتشو، ${arabic}`);
		}
	});
});
