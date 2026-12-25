import { expect, test } from "@playwright/test";
import { expectAccessible, openPreview, type PreviewState } from "./helpers/preview";

const enLight: PreviewState = { locale: "en", direction: "ltr", theme: "light" };

test("Chat docs show the surface", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chat");
	await expect(page.getByRole("log")).toBeVisible();
	await expect(page.getByText("Help me plan the project")).toBeVisible();
	await expect(page.getByText("I will break the work into clear steps.")).toBeVisible();
	await expect(page.getByRole("button", { name: "New chat" })).toBeVisible();
});

test("Chat composer inserts a newline with Shift+Enter and sends with Enter", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chat");
	const input = page.getByRole("textbox", { name: "Message" });
	await input.fill("First line");
	await input.press("End");
	await input.press("Shift+Enter");
	await expect(input).toHaveValue("First line\n");
	await input.press("Enter");
	await expect(input).toHaveValue("");
});

test("Chat action advances a turn and locks its control", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chat");
	await expect(page.getByRole("button", { name: "Approve plan" })).toBeEnabled();
	await page.getByRole("button", { name: "Approve plan" }).click();
	await expect(page.getByText("Approve plan", { exact: true })).toBeVisible();
	await expect(page.getByText("Approval recorded. I will start the next step.", { exact: true })).toBeVisible();
	await expect(page.getByRole("button", { name: "Approved" })).toBeDisabled();
	await expectAccessible(page);
});

test("Chat log follows content that grows before the event of its own scroll", async ({ page }) => {
	await openPreview(page, enLight, "/components/Chat");
	await page.getByRole("log").evaluate(async (log) => {
		const content = log.firstElementChild;
		if (!content) throw new Error("The log has no content element.");
		const add = (text: string) => {
			const block = document.createElement("div");
			block.style.minBlockSize = `${log.clientHeight}px`;
			block.textContent = text;
			content.append(block);
		};
		add("First tall reply");
		// This observer is newer than the log's own, so it runs after the follow and before the scroll event.
		await new Promise<void>((resolve) => {
			const observer = new ResizeObserver(() => {
				observer.disconnect();
				add("Second tall reply");
				resolve();
			});
			observer.observe(content);
		});
	});
	await expect(page.getByText("Second tall reply")).toBeInViewport();

	await page.getByRole("log").evaluate(async (log) => {
		const scrolled = new Promise((resolve) => log.addEventListener("scroll", resolve, { once: true }));
		log.scrollTop = 0;
		await scrolled;
		const block = document.createElement("div");
		block.textContent = "Reply below the reader";
		log.firstElementChild?.append(block);
	});
	await expect(page.getByText("Reply below the reader")).not.toBeInViewport();
	await expect(page.getByText("Help me plan the project")).toBeInViewport();
	await expectAccessible(page);
});
