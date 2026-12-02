import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef, useState } from "react";
import { z } from "zod/v4";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { type GenerationJob, GenerationQueueContent } from "./GenerationQueue.js";

const jobSchema = z.object({
	id: z.string().min(1),
	type: z.enum(["image", "video", "audio"]),
	prompt: z.string().min(1),
	status: z.enum(["queued", "running", "done", "failed"]),
	position: z.number().int().positive().optional(),
	progress: z.number().min(0).max(100).optional(),
	eta: z.union([z.number().nonnegative(), z.string().min(1)]).optional(),
	src: z.string().min(1).optional(),
	seconds: z.number().nonnegative().optional(),
	error: z.string().min(1).optional(),
	meta: z.string().min(1).optional(),
});

const propsSchema = z.object({
	title: z.string().min(1).optional(),
	jobs: z.array(jobSchema),
	defaultFilter: z.enum(["all", "image", "video", "audio"]).optional(),
});

export const GenerationQueueOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "GenerationQueue",
	description:
		"A gallery of image, video and audio generation jobs in their live states (queued, running, done, failed) with a type filter and cancel, retry and open actions.",
	props: propsSchema,
	component: function OpenUIGenerationQueue({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const locks = useRef(new Set<string>());
		const [locked, setLocked] = useState<ReadonlySet<string>>(new Set());

		const parsed = propsSchema.safeParse(props);
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}

		const sendAction = async (type: "cancel" | "retry" | "open", job: GenerationJob) => {
			if (streaming || locks.current.has(job.id)) return;
			locks.current.add(job.id);
			setLocked(new Set(locks.current));
			const verb =
				type === "cancel"
					? locale === "ar"
						? "إلغاء"
						: "Cancel"
					: type === "retry"
						? locale === "ar"
							? "إعادة المحاولة"
							: "Retry"
						: locale === "ar"
							? "فتح"
							: "Open";
			try {
				const result = await onAction?.({
					type,
					params: { id: job.id, type: job.type, status: job.status, prompt: job.prompt },
					humanFriendlyMessage: `${verb}: ${job.prompt}`,
					formName: "GenerationQueue",
					formState: {},
				});
				if (result !== false) return;
			} catch {}
			locks.current.delete(job.id);
			setLocked(new Set(locks.current));
		};

		return createElement(GenerationQueueContent, {
			title: parsed.data.title,
			jobs: parsed.data.jobs,
			defaultFilter: parsed.data.defaultFilter,
			locale,
			disabled: streaming,
			lockedJobIds: locked,
			onCancel: (job) => void sendAction("cancel", job),
			onRetry: (job) => void sendAction("retry", job),
			onOpen: (job) => void sendAction("open", job),
		});
	},
});

registerComponent(GenerationQueueOpenUI);
