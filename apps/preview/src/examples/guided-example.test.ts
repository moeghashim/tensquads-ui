import { createParser } from "@openuidev/lang-core";
import { expect, test } from "vitest";
import { createTensquadsLibrary } from "../../../../packages/ui/src/openui";
import { componentExamples } from "../task-index";
import { selectedExample } from "./guided-example";

test.each(["en", "ar"] as const)("guided OpenUI samples parse in %s", (locale) => {
	const parser = createParser(createTensquadsLibrary(locale).toJSONSchema());
	for (const task of componentExamples) {
		const guide = selectedExample(task.name, task.example)!;
		const result = parser.parse(guide.stream(locale === "ar"));
		expect(result.meta.errors).toEqual([]);
		expect(result.root).toBeTruthy();
	}
});

test("only an omitted example ID opens the default guide", () => {
	expect(selectedExample("Button", undefined)?.task.example).toBe("submit-once");
	expect(selectedExample("Button", "edit-price")).toBeUndefined();
});
