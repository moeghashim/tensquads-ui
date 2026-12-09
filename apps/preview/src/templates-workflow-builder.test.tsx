// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, expect, test, vi } from "vitest";
import { demoWorkflow } from "../../../templates/workflow-builder/demo-workflows";
import { WorkflowBuilder } from "../../../templates/workflow-builder/WorkflowBuilder";
import { Workflows } from "../../../templates/workflows/Workflows";

const agent = createAgent();

class ResizeObserverStub {
	observe() {}
	unobserve() {}
	disconnect() {}
}

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

function stubBrowser(phone: boolean) {
	vi.stubGlobal("ResizeObserver", ResizeObserverStub);
	vi.stubGlobal("matchMedia", (query: string) => ({
		matches: query === "(max-width: 40rem)" ? phone : false,
		media: query,
		addEventListener() {},
		removeEventListener() {},
	}));
}

for (const locale of ["en", "ar"] as const) {
	for (const mode of ["desktop", "phone"] as const) {
		test(`WorkflowBuilder has unique non-empty agent labels in ${locale} (${mode})`, () => {
			stubBrowser(mode === "phone");
			render(
				<WorkflowBuilder
					workflow={demoWorkflow("support", locale)}
					locale={locale}
					dir={locale === "ar" ? "rtl" : "ltr"}
					theme="light"
				/>,
			);

			const controls = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
			expect(controls.length).toBeGreaterThan(0);

			const seen = new Map<string, string>();
			for (const entry of controls) {
				const label = entry.label?.trim() ?? "";
				expect(label, `${entry.component} ${entry.ref} has an empty label in ${locale} (${mode})`).toBeTruthy();
				expect(
					seen.has(label),
					`Duplicate agent label "${label}" in ${locale} (${mode}): ${seen.get(label)} and ${entry.component} ${entry.ref}`,
				).toBe(false);
				seen.set(label, `${entry.component} ${entry.ref}`);
			}

			const labels = [...seen.keys()];
			if (locale === "en") {
				expect(labels).toEqual(
					expect.arrayContaining(["Duplicate step ⌘D", "While loop", "End step", "Step palette", "Add a step A"]),
				);
				if (mode === "phone") {
					expect(labels).toEqual(expect.arrayContaining(["Start", "End"]));
					expect(labels.some((label) => label.includes("Refund agent Agent · Pisa"))).toBe(true);
				}
			} else {
				expect(labels).toEqual(
					expect.arrayContaining(["نسخ الخطوة ⌘D", "حلقة تكرار", "خطوة النهاية", "لوحة الخطوات", "إضافة خطوة A"]),
				);
				if (mode === "phone") {
					expect(labels).toEqual(expect.arrayContaining(["البداية", "النهاية"]));
					expect(labels.some((label) => label.includes("وكيل الاسترداد وكيل · بيزا"))).toBe(true);
				}
			}
		});
	}
}

test("Workflows formats Arabic metrics with Arabic-Indic digits", () => {
	const { container } = render(<Workflows locale="ar" />);
	const text = container.textContent ?? "";
	expect(text).toContain("٢٤");
	expect(text).toContain("٩٦٪");
	expect(text).toContain("٠");
	expect(text).not.toMatch(/[0-9]/);
});
