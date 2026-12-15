import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AGENT_ROLE_TO_SLUG, AGENT_SLUG_TO_ROLE, AgentRoleSchema, type AgentState } from "../../schemas/index.js";
import {
	AGENT_LOOP_STATES,
	SQUADMATE_CSS,
	SQUADMATE_PARTS,
	SQUADMATES,
	Squadmate,
	SquadmatePortraits,
	squadmateMarkup,
	UnknownSquadmateError,
	UnknownSquadmateStateError,
} from "../../squadmates/index.js";
import { Avatar } from "../Avatar/Avatar.js";
import { SquadmateModels, squadmateAccessibleName } from "./Squadmate.js";
import type { SquadmateCanvas3DProps } from "./scene/SquadmateCanvas3D.js";

const golden = JSON.parse(
	readFileSync(join(process.cwd(), "packages/ui/src/squadmates/markup.golden.json"), "utf8"),
) as Record<string, string>;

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

const scene = vi.hoisted(() => ({
	load: vi.fn(),
	render: vi.fn<(props: SquadmateCanvas3DProps) => React.ReactElement>(),
}));

vi.mock(import("./scene/SquadmateCanvas3D.js"), async (importOriginal) => {
	scene.load();
	const original = await importOriginal();
	scene.render.mockImplementation((props) => <original.SquadmateCanvas3D {...props} />);
	return { ...original, SquadmateCanvas3D: scene.render };
});

describe("Squadmate rendering tiers", () => {
	afterEach(() => {
		cleanup();
		scene.render.mockClear();
		scene.load.mockClear();
		vi.unstubAllGlobals();
	});

	it("does not import the canvas for SSR, small, still or reduced portraits", async () => {
		expect(renderToString(<Squadmate agent="petra" state="done" animated />)).not.toContain("<canvas");
		render(
			<>
				<Squadmate agent="petra" state="done" animated size={63} />
				<Squadmate agent="petra" state="done" size={160} />
				<div data-ts-motion-reduced="">
					<Squadmate agent="petra" state="done" animated />
				</div>
			</>,
		);
		await act(async () => vi.dynamicImportSettled());
		expect(scene.load).not.toHaveBeenCalled();
		expect(scene.render).not.toHaveBeenCalled();
	});

	it("defers the scene until the system allows motion", async () => {
		const reduced = Object.assign(new EventTarget(), { matches: true });
		vi.stubGlobal("matchMedia", (query: string) => (query.includes("reduced-motion") ? reduced : { matches: true }));
		render(<Squadmate agent="petra" state="idle" animated />);
		await act(async () => vi.dynamicImportSettled());
		expect(scene.load).not.toHaveBeenCalled();
		expect(scene.render).not.toHaveBeenCalled();
		act(() => {
			reduced.matches = false;
			reduced.dispatchEvent(new Event("change"));
		});
		await waitFor(() => expect(scene.render.mock.lastCall?.[0].theme).toBe("dark"));
	});

	it("keeps the named WebP and badge after the real canvas reports missing WebGL", async () => {
		const errors = vi.spyOn(console, "error");
		try {
			const { container } = render(
				<SquadmateModels baseUrl="/models">
					<Squadmate agent="petra" state="planning" animated size={64} />
				</SquadmateModels>,
			);
			await waitFor(() => expect(scene.render).toHaveBeenCalled());
			expect(scene.render.mock.calls[0]?.[0].modelsBaseUrl).toBe("/models");
			await waitFor(() => expect(container.querySelector("canvas, [data-3d-ready]")).toBeNull());
			expect(screen.getByRole("img", { name: "Petra, Planning" }).getAttribute("src")).toMatch(
				/petra-full-160.webp$/,
			);
			expect(container.querySelector('[data-badge="planning"]')).toBeInTheDocument();
			expect(errors).not.toHaveBeenCalled();
		} finally {
			errors.mockRestore();
		}
	});

	it("hands off to one live rig, follows its surroundings and restores the poster on reduced motion", async () => {
		await import("./scene/SquadmateCanvas3D.js");
		const original = scene.render.getMockImplementation();
		scene.render.mockImplementation(({ className }) => <canvas className={className} />);
		const latest = () => ({ ...scene.render.mock.lastCall?.[0] });
		const mate = (state: AgentState) => (
			<Squadmate
				agent="petra"
				state={state}
				animated
				action="wave"
				speed={2}
				blendDuration={0.4}
				showSkeleton
				interactive
			/>
		);
		try {
			const { container, rerender } = render(mate("planning"));
			await waitFor(() => expect(container.querySelector("canvas")).toBeInTheDocument());
			const canvas = container.querySelector("canvas");
			expect(container.firstChild).not.toHaveAttribute("data-3d-ready");
			expect(latest()).toMatchObject({
				action: "wave",
				speed: 2,
				blendDuration: 0.4,
				showSkeleton: true,
				interactive: true,
			});
			act(() => latest()?.onReady?.());
			rerender(mate("done"));
			expect(container.querySelector("canvas")).toBe(canvas);
			expect(container.firstChild).toHaveAttribute("data-3d-ready", "true");
			expect(container.querySelector('[data-badge="done"]')).toBeInTheDocument();
			container.dir = "rtl";
			container.dataset.theme = "dark";
			await waitFor(() => expect(latest()).toMatchObject({ state: "done", theme: "dark", direction: "rtl" }));
			container.setAttribute("data-ts-motion-reduced", "");
			await waitFor(() => expect(container.querySelector("canvas")).toBeNull());
			expect(container.firstChild).not.toHaveAttribute("data-3d-ready");
			expect(screen.getByRole("img", { name: "Petra, Done" })).toBeInTheDocument();
		} finally {
			if (original) scene.render.mockImplementation(original);
		}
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
		expect(initialRoot?.querySelector("[data-impulse]")).toBeNull();
		expect(initialRoot).toHaveAttribute("data-animated", "");
		expect(initialRoot).toHaveAttribute("data-state", "planning");

		rerender(<Squadmate agent="petra" state="planning" locale="ar" animated />);
		expect(container.querySelector(".ts-squadmate")).toBe(initialRoot);
		expect(screen.getByRole("img", { name: "بترا، تخطيط" })).toBeInTheDocument();

		rerender(<Squadmate agent="petra" state="done" locale="ar" animated />);
		const nextRoot = container.querySelector(".ts-squadmate");
		expect(nextRoot).not.toBe(initialRoot);
		expect(nextRoot?.querySelector("[data-impulse]")).toBeInTheDocument();
		expect(nextRoot).toHaveAttribute("data-state", "done");
		expect(nextRoot).toHaveAttribute("data-animated", "");
		expect(screen.getByRole("img", { name: "بترا، تم" })).toBeInTheDocument();
	});

	it("clamps the hero tilt, releases it on leave and keeps tiny and reduced portraits still", () => {
		const { container, rerender } = render(<Squadmate agent="petra" state="idle" animated />);
		const move = () => {
			const root = container.querySelector<HTMLElement>(".ts-squadmate")!;
			vi.spyOn(root, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 64, 64));
			fireEvent.pointerMove(root, { pointerType: "mouse", clientX: 100, clientY: 100 });
			return root.style.getPropertyValue("--ts-portrait-tilt");
		};
		expect(move()).toContain("rotateY(4deg)");
		const hero = container.querySelector<HTMLElement>(".ts-squadmate")!;
		fireEvent.pointerLeave(hero);
		expect(hero.style.getPropertyValue("--ts-portrait-tilt")).toBe("");
		rerender(<Squadmate agent="petra" state="planning" size={24} animated />);
		expect(move()).toBe("");
		expect(container.querySelector("[data-impulse]")).toBeNull();
		container.setAttribute("data-ts-motion-reduced", "");
		rerender(<Squadmate agent="petra" state="done" animated />);
		expect(move()).toBe("");
		expect(container.querySelector("[data-impulse]")).toBeNull();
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

describe("SquadmatePortraits provider", () => {
	it("builds src and srcSet with one slash for baseUrl without a trailing slash", () => {
		const { container, unmount } = render(
			<SquadmatePortraits baseUrl="/squadmates/portraits">
				<Squadmate agent="petra" state="planning" size={48} />
				<Squadmate agent="pisa" state="done" size={64} />
			</SquadmatePortraits>,
		);

		const bust = within(container).getByRole("img", { name: "Petra, Planning" });
		expect(bust).toHaveAttribute("src", "/squadmates/portraits/petra-bust-64.webp");
		expect(bust).toHaveAttribute(
			"srcset",
			"/squadmates/portraits/petra-bust-64.webp 1x, /squadmates/portraits/petra-bust-128.webp 2x",
		);

		const full = within(container).getByRole("img", { name: "Pisa, Done" });
		expect(full).toHaveAttribute("src", "/squadmates/portraits/pisa-full-160.webp");
		expect(full).toHaveAttribute(
			"srcset",
			"/squadmates/portraits/pisa-full-160.webp 1x, /squadmates/portraits/pisa-full-320.webp 2x",
		);
		unmount();
	});

	it("normalizes trailing slashes on baseUrl", () => {
		const { container, unmount } = render(
			<SquadmatePortraits baseUrl="https://cdn.example.com/portraits/">
				<Squadmate agent="kyoto" state="running" size={32} />
				<Squadmate agent="rio" state="idle" size={96} />
			</SquadmatePortraits>,
		);

		const bust = within(container).getByRole("img", { name: "Kyoto, Running skill" });
		expect(bust).toHaveAttribute("src", "https://cdn.example.com/portraits/kyoto-bust-64.webp");
		expect(bust).toHaveAttribute(
			"srcset",
			"https://cdn.example.com/portraits/kyoto-bust-64.webp 1x, https://cdn.example.com/portraits/kyoto-bust-128.webp 2x",
		);

		const full = within(container).getByRole("img", { name: "Rio, Idle" });
		expect(full).toHaveAttribute("src", "https://cdn.example.com/portraits/rio-full-160.webp");
		expect(full).toHaveAttribute(
			"srcset",
			"https://cdn.example.com/portraits/rio-full-160.webp 1x, https://cdn.example.com/portraits/rio-full-320.webp 2x",
		);
		unmount();
	});

	it("applies baseUrl to a Squadmate rendered inside another component", () => {
		const { container, unmount } = render(
			<SquadmatePortraits baseUrl="/assets/portraits">
				<Avatar squadmate="petra" state="planning" size="md" />
			</SquadmatePortraits>,
		);

		expect(within(container).getByRole("img", { name: "Petra, Planning" })).toBeInTheDocument();
		const image = container.querySelector("img.ts-squadmate__img");
		expect(image).toHaveAttribute("src", "/assets/portraits/petra-bust-64.webp");
		expect(image).toHaveAttribute(
			"srcset",
			"/assets/portraits/petra-bust-64.webp 1x, /assets/portraits/petra-bust-128.webp 2x",
		);
		unmount();
	});

	it("isolates sibling providers and keeps the default URL outside a provider", () => {
		const { container, unmount } = render(
			<>
				<SquadmatePortraits baseUrl="/app-a/portraits">
					<Squadmate agent="petra" state="idle" size={48} />
				</SquadmatePortraits>
				<SquadmatePortraits baseUrl="/app-b/portraits/">
					<Squadmate agent="pisa" state="idle" size={48} />
				</SquadmatePortraits>
				<Squadmate agent="kyoto" state="idle" size={48} />
			</>,
		);

		expect(within(container).getByRole("img", { name: "Petra, Idle" })).toHaveAttribute(
			"src",
			"/app-a/portraits/petra-bust-64.webp",
		);
		expect(within(container).getByRole("img", { name: "Pisa, Idle" })).toHaveAttribute(
			"src",
			"/app-b/portraits/pisa-bust-64.webp",
		);
		const outside = within(container).getByRole("img", { name: "Kyoto, Idle" });
		expect(outside.getAttribute("src")).toMatch(/kyoto-bust-64\.webp$/);
		expect(outside.getAttribute("src")).not.toMatch(/^\/app-/);
		unmount();
	});

	it("renders identical server and browser markup and hydrates with no warning", () => {
		const tree = (
			<SquadmatePortraits baseUrl="/squadmates/portraits">
				<Squadmate agent="petra" state="planning" size={48} />
				<Squadmate agent="pisa" state="done" size={64} />
			</SquadmatePortraits>
		);
		const html = renderToString(tree);
		expect(html).toContain('src="/squadmates/portraits/petra-bust-64.webp"');
		expect(html).toContain(
			'srcSet="/squadmates/portraits/petra-bust-64.webp 1x, /squadmates/portraits/petra-bust-128.webp 2x"',
		);
		expect(html).toContain('src="/squadmates/portraits/pisa-full-160.webp"');

		const container = document.createElement("div");
		container.innerHTML = html;
		document.body.appendChild(container);

		const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
		const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
		const onRecoverableError = vi.fn();

		let root: ReturnType<typeof hydrateRoot> | undefined;
		try {
			act(() => {
				root = hydrateRoot(container, tree, { onRecoverableError });
			});
			expect(onRecoverableError).not.toHaveBeenCalled();
			expect(errorSpy).not.toHaveBeenCalled();
			expect(warnSpy).not.toHaveBeenCalled();
			expect(within(container).getByRole("img", { name: "Petra, Planning" })).toHaveAttribute(
				"src",
				"/squadmates/portraits/petra-bust-64.webp",
			);
		} finally {
			act(() => {
				root?.unmount();
			});
			container.remove();
			errorSpy.mockRestore();
			warnSpy.mockRestore();
		}
	});
});
