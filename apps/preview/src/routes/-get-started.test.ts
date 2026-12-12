// @vitest-environment node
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
	checkExample,
	createExample,
	installCommand,
	localeExample,
	nextLayoutExample,
	nextRouteExample,
	openuiClientExample,
	openuiProgramExample,
	reactExample,
	styleExample,
	uiSdkVersion,
	workerExample,
} from "../get-started-examples";
import { markdownPath } from "../markdown-path";

describe("getting started example exports", () => {
	it("uses an explicit placeholder only when there is no build revision", () => {
		expect(installCommand("")).toBe("npm install github:moeghashim/tensquads-ui#<commit-sha>");
		const sha = "a".repeat(40);
		expect(installCommand(sha)).toBe(`npm install github:moeghashim/tensquads-ui#${sha}`);
	});

	it("keeps the global stylesheet in README order", () => {
		const readme = readFileSync(new URL("../../../../README.md", import.meta.url), "utf8");
		expect(readme).toContain(styleExample);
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

	it("publishes Render streamed UI and Agent-ready screens in both locale twins", () => {
		expect(uiSdkVersion).toBe(pkg.dependencies["@ui-sdk/react"]);
		const { files } = buildMarkdown();
		for (const locale of ["en", "ar"] as const) {
			const twin = files[markdownPath("/get-started", locale)];
			const copy = siteCopy[locale].getStartedPage;
			expect(twin, `missing twin for ${locale}`).toBeDefined();
			for (const text of [
				copy.newApp,
				createExample,
				copy.existingApp,
				checkExample,
				styleExample,
				localeExample,
				copy.proof,
				copy.agentTask,
			]) {
				expect(twin).toContain(text);
			}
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
			["ProfileForm.tsx", reactExample, "tsx"],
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
