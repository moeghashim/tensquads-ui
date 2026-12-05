import { expect, test } from "@playwright/test";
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
