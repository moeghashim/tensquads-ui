// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { AppShell, appShellCopy } from "../../../templates/app-shell/AppShell";

afterEach(cleanup);

const mark = () => document.querySelector(".ts-sidebar-brand-icon")?.textContent;

test.each([
	["en", "N", "Acme Store", "A"],
	["ar", "م", "دكان القمر", "د"],
] as const)("the %s brand mark follows the brand unless the host gives one", (locale, sample, brand, letter) => {
	const copy = appShellCopy[locale];
	const { rerender } = render(<AppShell locale={locale} />);
	expect(mark()).toBe(sample);
	rerender(<AppShell locale={locale} copy={{ ...copy, brand }} />);
	expect(mark()).toBe(letter);
	rerender(<AppShell locale={locale} copy={{ ...copy, brand, brandMark: "Z" }} />);
	expect(mark()).toBe("Z");
});
