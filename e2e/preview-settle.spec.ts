import { expect, type Page, test } from "@playwright/test";
import { waitForAnimationsToSettle } from "./helpers/preview";

for (const attribute of ["data-starting-style", "data-ending-style"]) {
	for (const framed of [false, true]) {
		test(`settle waits for ${attribute} and its animation in ${framed ? "a frame" : "the page"}`, async ({
			page,
		}) => {
			await page.setContent(framed ? '<iframe title="Preview"></iframe>' : "");
			const frame = framed ? page.frames()[1] : page.mainFrame();
			await frame.setContent(`
                <button type="button">Continue transition</button>
                <p role="status" ${attribute}>Pending</p>
            `);
			await frame.evaluate((attribute) => {
				const status = document.querySelector('[role="status"]')!;
				document.querySelector("button")!.onclick = () => {
					status.removeAttribute(attribute);
					status.textContent = "Animating";
					const animation = status.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000 });
					void animation.finished.then(() => {
						status.textContent = "Settled";
					});
				};
			}, attribute);

			// D49: settling includes the pending lifecycle and the finite animation it starts.
			await Promise.all([
				waitForAnimationsToSettle(page),
				frame.getByRole("button", { name: "Continue transition" }).click(),
			]);
			expect(await frame.getByRole("status").textContent()).toBe("Settled");
		});
	}
}

// The `card` skips its content when it is out of view. It holds an animation on a child, on a child's
// pseudo-element and on its own pseudo-element. `plain` uses `display: contents`, which has no box.
const fixture = `
<style>
	@keyframes fade { from { opacity: 0.2; color: red; } to { opacity: 1; color: black; } }
	#spacer { block-size: 0; }
	#card { content-visibility: auto; contain-intrinsic-size: auto 100px; }
	.pseudo::before, #card::before { content: "•"; display: block; }
	#plain { display: contents; }
</style>
<div id="spacer"></div>
<div id="card">
	<div class="move">child</div>
	<div class="pseudo">pseudo</div>
</div>
<div id="plain"><span>contents</span></div>
`;

const cardTargets = [".move", ".pseudo::before", "#card::before"];

async function startAnimations(page: Page, targets: string[], duration: string) {
	await page.addStyleTag({ content: `${targets.join(", ")} { animation: fade ${duration} linear both; }` });
	await expect.poll(() => animationStates(page)).toEqual(targets.map(() => "running"));
}

const animationStates = (page: Page) =>
	page.evaluate(() => document.getAnimations().map((animation) => animation.playState));

test("a skipped, held animation does not block the wait", async ({ page }) => {
	// The clock of the page is under test control here, so the wait must not depend on it.
	await page.clock.install();
	await page.setContent(fixture);
	await startAnimations(page, cardTargets, "600s");
	await page.evaluate(() => {
		document.querySelector<HTMLElement>("#spacer")!.style.blockSize = "5000px";
	});
	await waitForAnimationsToSettle(page);
	expect(await animationStates(page)).toEqual(["running", "running", "running"]);
});

for (const target of [...cardTargets, "#plain"]) {
	test(`settle waits for a rendered finite animation on ${target}`, async ({ page }) => {
		await page.setContent(fixture);
		await startAnimations(page, [target], "1s");
		await waitForAnimationsToSettle(page);
		expect(await animationStates(page)).toEqual(["finished"]);
	});
}

test("content that becomes skipped during the wait does not block it", async ({ page }) => {
	await page.setViewportSize({ width: 800, height: 4000 });
	await page.setContent(fixture);
	await page.evaluate(() => {
		document.querySelector<HTMLElement>("#spacer")!.style.blockSize = "3000px";
	});
	await startAnimations(page, [".move"], "600s");
	await page.evaluate(() => {
		const child = document.querySelector<HTMLElement>(".move")!;
		const checkVisibility = child.checkVisibility.bind(child);
		child.checkVisibility = (options) => {
			const rendered = checkVisibility(options);
			if (options?.contentVisibilityAuto && rendered) child.dataset.rendered = "true";
			return rendered;
		};
	});
	const wait = waitForAnimationsToSettle(page);
	await expect(page.locator(".move")).toHaveAttribute("data-rendered", "true");
	await page.setViewportSize({ width: 800, height: 600 });
	await wait;
	expect(await animationStates(page)).toEqual(["running"]);
});
