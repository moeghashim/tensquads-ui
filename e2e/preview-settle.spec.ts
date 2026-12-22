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
const fixture = (duration: string) => `
<style>
	@keyframes fade { from { opacity: 0.2; color: red; } to { opacity: 1; color: black; } }
	#spacer { block-size: 0; }
	#card { content-visibility: auto; contain-intrinsic-size: auto 100px; }
	.run .move, .run .pseudo::before, .run#card::before { animation: fade ${duration} linear both; }
	.pseudo::before, #card::before { content: "•"; display: block; }
	#plain { display: contents; }
</style>
<div id="spacer"></div>
<div id="card">
	<div class="move">child</div>
	<div class="pseudo">pseudo</div>
</div>
<div id="plain" class="move"><span>contents</span></div>
`;

async function startAnimations(page: Page) {
	await page.evaluate(() => {
		document.querySelector("#card")?.classList.add("run");
		document.querySelector("#plain")?.parentElement?.classList.add("run");
	});
	await expect.poll(() => cardStates(page)).toEqual(["running", "running", "running"]);
}

const cardStates = (page: Page) =>
	page.evaluate(() =>
		document
			.getAnimations()
			.filter((animation) => {
				const target = (animation.effect as KeyframeEffect).target;
				return target?.closest("#card");
			})
			.map((animation) => animation.playState),
	);

test("a skipped, held animation does not block the wait", async ({ page }) => {
	// The clock of the page is under test control here, so the wait must not depend on it.
	await page.clock.install();
	await page.setContent(fixture("600s"));
	await startAnimations(page);
	await page.evaluate(() => {
		document.querySelector("#plain")?.remove();
		document.querySelector<HTMLElement>("#spacer")!.style.blockSize = "5000px";
	});
	await waitForAnimationsToSettle(page);
	expect(await cardStates(page)).toEqual(["running", "running", "running"]);
});

test("a rendered finite animation still waits", async ({ page }) => {
	await page.setContent(fixture("1s"));
	await startAnimations(page);
	await waitForAnimationsToSettle(page);
	const states = await page.evaluate(() => document.getAnimations().map((animation) => animation.playState));
	expect(states).toEqual(["finished", "finished", "finished", "finished"]);
});

test("content that becomes skipped during the wait does not block it", async ({ page }) => {
	await page.setViewportSize({ width: 800, height: 4000 });
	await page.setContent(fixture("600s"));
	await page.evaluate(() => {
		document.querySelector("#plain")?.remove();
		document.querySelector<HTMLElement>("#spacer")!.style.blockSize = "3000px";
	});
	await startAnimations(page);
	// A wait reads `finished`. This shows that the helper has started to wait.
	await page.evaluate(() => {
		const finished = Object.getOwnPropertyDescriptor(Animation.prototype, "finished")!;
		Object.defineProperty(Animation.prototype, "finished", {
			get() {
				document.documentElement.dataset.waiting = "true";
				return finished.get!.call(this);
			},
		});
	});
	const wait = waitForAnimationsToSettle(page);
	await expect(page.locator("html")).toHaveAttribute("data-waiting", "true");
	await page.setViewportSize({ width: 800, height: 600 });
	await wait;
	expect(await cardStates(page)).toEqual(["running", "running", "running"]);
});
