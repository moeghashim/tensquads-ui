"use client";

import { createElement, useContext, useRef, useState } from "react";
import { ActionHandlerContext } from "../../openui/action-handler.js";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useControlsDisabled, useHideEmpty, useUnsent } from "../../openui/unfinished.js";
import { filterJobs, type GenerationFilter, type GenerationJob, GenerationQueueContent } from "./GenerationQueue.js";
import { GenerationQueueOpenUISpec, propsSchema } from "./GenerationQueue.openui.schema.js";

export const GenerationQueueOpenUI: OpenUIComponentDefinition = defineComponent({
	...GenerationQueueOpenUISpec,
	component: function OpenUIGenerationQueue({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const onAction = useContext(ActionHandlerContext);
		const streaming = useIsStreaming();
		const controlsDisabled = useControlsDisabled();
		const locks = useRef(new Set<string>());
		const [locked, setLocked] = useState<ReadonlySet<string>>(new Set());

		const parsed = propsSchema.safeParse(props);
		const [selected, onFilterChange] = useState<GenerationFilter>();
		const filter = selected ?? parsed.data?.defaultFilter ?? "all";
		const visible = filterJobs(parsed.data?.jobs ?? [], filter);
		const hidden = useHideEmpty(selected === undefined && !visible.length);
		const unsent = useUnsent(visible.length > 0);
		if (!parsed.success) {
			if (streaming) return null;
			throw parsed.error;
		}
		if (hidden) return null;

		const sendAction = async (type: "cancel" | "retry" | "open", job: GenerationJob) => {
			if (controlsDisabled || locks.current.has(job.id)) return;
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
			filter,
			onFilterChange,
			locale,
			disabled: controlsDisabled || unsent,
			lockedJobIds: locked,
			onCancel: (job) => void sendAction("cancel", job),
			onRetry: (job) => void sendAction("retry", job),
			onOpen: (job) => void sendAction("open", job),
		});
	},
});

registerComponent(GenerationQueueOpenUI);
