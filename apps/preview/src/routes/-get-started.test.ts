import { describe, expect, it } from "vitest";
import { createTensquadsLibrary } from "../../../../packages/ui/src/openui/index";
import { createAnthropicProvider } from "../../../../packages/ui/src/openui/server/anthropic";
import {
	buildSystemPrompt,
	OpenUIServerError,
	readOpenUIRequest,
	streamOpenUIResponse,
} from "../../../../packages/ui/src/openui/server/index";
import { Button, Field, FieldLabel, Input, themeInitScript } from "../../../../packages/ui/src/react/index";
import { SquadmatePortraits } from "../../../../packages/ui/src/squadmates/index";

describe("getting started example exports", () => {
	it("exports each React, Next.js, and Worker API shown in the examples", () => {
		expect([Button, Field, FieldLabel, Input, SquadmatePortraits].every((value) => typeof value === "function")).toBe(
			true,
		);
		expect(typeof themeInitScript).toBe("string");
		expect(
			[
				createTensquadsLibrary,
				buildSystemPrompt,
				createAnthropicProvider,
				OpenUIServerError,
				readOpenUIRequest,
				streamOpenUIResponse,
			].every((value) => typeof value === "function"),
		).toBe(true);
	});
});
