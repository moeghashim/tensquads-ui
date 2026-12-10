import { z } from "zod/v4";

const propsSchema = z.object({
	label: z.string().min(1).describe("Field label describing the value"),
	value: z.string().min(1).describe("Read-only text value to copy (such as a URL or key)"),
	description: z.string().min(1).optional().describe("Optional helper text below the field"),
	copyLabel: z.string().min(1).optional().describe("Label for the copy button"),
	copiedLabel: z.string().min(1).optional().describe("Label shown after copying"),
});

export const CopyFieldOpenUISpec = {
	name: "CopyField",
	description: "A labeled read-only monospace field with an integrated CopyButton for endpoints, secrets, and IDs.",
	props: propsSchema,
};
