// @vitest-environment node
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { createAgent, registerTools } from "@ui-sdk/react/agent";
import { transformWithOxc } from "vite";
import { describe, expect, it } from "vitest";
import pkg from "../../../../package.json";
import { createTensquadsLibrary, TensquadsRenderer } from "../../../../packages/ui/src/openui/index";
import { createAnthropicProvider } from "../../../../packages/ui/src/openui/server/anthropic";
import {
	buildSystemPrompt,
	OpenUIServerError,
	readOpenUIRequest,
	streamOpenUIResponse,
} from "../../../../packages/ui/src/openui/server/index";
import {
	Button,
	ChatReply,
	Field,
	FieldLabel,
	Input,
	themeInitScript,
	useChat,
} from "../../../../packages/ui/src/react/index";
import { SquadmatePortraits } from "../../../../packages/ui/src/squadmates/index";
import { buildMarkdown } from "../../scripts/site-markdown";
import { siteCopy } from "../copy";
import {
	agentBridgeExample,
	agentInstallExample,
	installCommand,
	localeExample,
	nextLayoutExample,
	nextRouteExample,
	openuiClientExample,
	openuiProgramExample,
	reactExample,
	uiSdkVersion,
	workerExample,
} from "../get-started-examples";
import { markdownPath } from "../markdown-path";

function sectionBlocks(markdown: string, heading: string) {
	const section = markdown.split(/^## /m).find((part) => part.startsWith(`${heading}\n`));
	expect(section, heading).toBeDefined();
	return Array.from(section!.matchAll(/^```(\w+)\n([\s\S]*?)\n```$/gm), ([, language, code]) => ({ language, code }));
}

describe("getting started example exports", () => {
	it("matches the supported React peer range and App Router version", () => {
		expect(pkg.peerDependencies.react).toBe(">=19.2.0 <20");
		expect(pkg.peerDependencies["react-dom"]).toBe(pkg.peerDependencies.react);
		for (const locale of ["en", "ar"] as const) {
			const { prerequisites, pnpmNote } = siteCopy[locale].getStartedPage;
			for (const part of ["React DOM", "19.2", "Next.js 16", "App Router"]) expect(prerequisites).toContain(part);
			for (const part of [
				"pnpm 10",
				"ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED",
				"@tensquads/ui",
				"onlyBuiltDependencies",
				"pnpm-workspace.yaml",
			])
				expect(pnpmNote).toContain(part);
		}
	});

	it("formats the missing commit as inline code in both install guides", () => {
		const { files } = buildMarkdown("");
		for (const locale of ["en", "ar"] as const) {
			for (const path of ["/", "/get-started"]) {
				const twin = files[markdownPath(path, locale)];
				expect(twin).toContain("`<commit-sha>`");
				expect(twin).toContain("tensquads-ui#<commit-sha>");
			}
		}
	});

	it("uses an explicit placeholder only when there is no build revision", () => {
		expect(installCommand("")).toBe("npm install github:moeghashim/tensquads-ui#<commit-sha>");
		const sha = "a".repeat(40);
		expect(installCommand(sha)).toBe(`npm install github:moeghashim/tensquads-ui#${sha}`);
	});

	it("exports each React, OpenUI, Next.js, Worker, and agent API shown in the examples", () => {
		expect(
			[Button, ChatReply, Field, FieldLabel, Input, SquadmatePortraits, TensquadsRenderer, useChat].every(
				(value) => typeof value === "function",
			),
		).toBe(true);
		expect(typeof themeInitScript).toBe("string");
		expect(
			[
				createAgent,
				registerTools,
				createTensquadsLibrary,
				buildSystemPrompt,
				createAnthropicProvider,
				OpenUIServerError,
				readOpenUIRequest,
				streamOpenUIResponse,
			].every((value) => typeof value === "function"),
		).toBe(true);
	});

	it("publishes ordered setup steps and examples in both locale twins", () => {
		expect(uiSdkVersion).toBe(pkg.dependencies["@ui-sdk/react"]);
		const readme = readFileSync(new URL("../../../../README.md", import.meta.url), "utf8");
		const readmeStyles = sectionBlocks(readme, "Styles, locale, and theme")[0];
		expect(readmeStyles?.language).toBe("css");
		const { files } = buildMarkdown();
		for (const locale of ["en", "ar"] as const) {
			const twin = files[markdownPath("/get-started", locale)];
			const copy = siteCopy[locale].getStartedPage;
			assert.ok(twin, `missing twin for ${locale}`);
			expect(sectionBlocks(twin, copy.newApp)).toEqual([
				{ language: "sh", code: "npm create vite@latest my-app -- --template react-ts\ncd my-app\nnpm install" },
			]);
			expect(sectionBlocks(twin, copy.existingApp)).toEqual([
				{ language: "sh", code: "node --version\nnpm ls react react-dom" },
			]);
			expect(sectionBlocks(twin, copy.stylesTitle)).toEqual([
				// A new Vite app takes the same files in src/main.tsx.
				{ language: "ts", code: readmeStyles?.code?.replaceAll("@import", "import") },
				readmeStyles,
				{ language: "html", code: localeExample },
			]);
			expect(sectionBlocks(twin, copy.reactTitle)).toEqual([
				{ language: "tsx", code: reactExample },
				{ language: "sh", code: "npm run dev" },
			]);
			expect(twin).toContain(copy.prerequisites);
			expect(twin).toContain(copy.pnpmNote);
			expect(sectionBlocks(twin, copy.nextjsTitle)[0]).toEqual(readmeStyles);
			expect(twin).toContain(copy.proof);
			const instructions = twin.split(`**${copy.agentSetup}**`)[1]?.split(/^## /m)[0];
			expect(instructions).toContain("https://tensquads-ui-preview.moe-678.workers.dev/start.md");
			expect(twin).toContain(`## ${copy.openuiClientTitle}`);
			expect(twin).toContain(`## ${copy.agentTitle}`);
			expect(twin).toContain(copy.agentLead(uiSdkVersion));
			expect(twin).toContain(agentInstallExample);
			expect(twin).toContain(openuiClientExample);
			expect(twin).toContain(openuiProgramExample);
			expect(twin).toContain(agentBridgeExample);
			expect(twin).toContain("data-agent-confirm");
			expect(twin).toContain("README.md#agent-ready-screens");
			expect(twin).toContain("templates/dashboard/agent.ts");
			expect(twin).toContain("templates/workflow-builder/agent.ts");
		}
	});

	it("parses the OpenUI program and TypeScript/TSX code samples with no syntax errors", async () => {
		const parsed = createParser(createTensquadsLibrary("en").toJSONSchema()).parse(openuiProgramExample);
		expect(parsed.meta.errors).toEqual([]);

		const tsSamples: Array<[string, string, "ts" | "tsx"]> = [
			["App.tsx", reactExample, "tsx"],
			["GeneratedPanel.tsx", openuiClientExample, "tsx"],
			["worker.ts", workerExample, "ts"],
			["app/layout.tsx", nextLayoutExample, "tsx"],
			["app/api/chat/route.ts", nextRouteExample, "ts"],
			["agent.ts", agentBridgeExample, "ts"],
		];
		for (const [filename, source, lang] of tsSamples) {
			const result = await transformWithOxc(source, filename, { lang });
			expect(result.code.length, `${filename} produced empty output`).toBeGreaterThan(0);
		}
	});
});
