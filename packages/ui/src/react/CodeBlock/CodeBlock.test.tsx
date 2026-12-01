import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { CodeBlock } from "./CodeBlock.js";
import "./CodeBlock.openui.js";

describe("CodeBlock", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("renders plain code with line numbers, LTR direction, and copies plain code", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		const sample = "const x = 1;\nconsole.log(x);";

		const { container, getByRole, getByText } = render(
			<CodeBlock code={sample} filename="index.ts" language="TypeScript" />,
		);

		const root = container.querySelector('[data-slot="code-block"]');
		expect(root).toHaveAttribute("dir", "ltr");
		expect(getByText("index.ts")).toBeInTheDocument();
		expect(getByText("TypeScript")).toBeInTheDocument();
		expect(container.querySelectorAll(".ts-code-block__line")).toHaveLength(2);

		await act(async () => {
			fireEvent.click(getByRole("button", { name: "Copy" }));
		});
		expect(writeText).toHaveBeenCalledWith(sample);
	});

	it("renders host-supplied highlighted lines while still copying plain code", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
		const sample = "export const ok = true;";

		const { getByRole, getByTestId } = render(
			<CodeBlock
				code={sample}
				tag="host-highlighted"
				highlighted={[
					<span key="1" data-testid="hl">
						export const ok = true;
					</span>,
				]}
			/>,
		);

		expect(getByTestId("hl")).toBeInTheDocument();
		await act(async () => {
			fireEvent.click(getByRole("button", { name: "Copy" }));
		});
		expect(writeText).toHaveBeenCalledWith(sample);
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/CodeBlock/CodeBlock.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByRole, getByText } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		expect(getByText("verify-webhook.ts")).toBeInTheDocument();
		expect(getByRole("button", { name: locale === "ar" ? "نسخ" : "Copy" })).toBeInTheDocument();
	});
});
