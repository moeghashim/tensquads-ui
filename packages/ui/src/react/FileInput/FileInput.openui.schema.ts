import { z } from "zod/v4";

export const fileInputProps = z.object({
	label: z.string().min(1),
	description: z.string().optional(),
	buttonLabel: z.string().min(1).optional(),
	accept: z.array(z.string().min(1)).max(20).optional(),
	multiple: z.boolean().default(false),
	disabled: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

export const FileInputOpenUISpec = {
	name: "FileInput",
	description: "A file dropzone with a keyboard trigger and removable file list.",
	props: fileInputProps,
};
