"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { SearchActivity } from "./SearchActivity.js";
import { SearchActivityOpenUISpec, searchActivityPropsSchema } from "./SearchActivity.openui.schema.js";

type SearchActivityOpenUIProps = z.infer<typeof searchActivityPropsSchema>;

function SearchActivityOpenUIView({ props }: { props: SearchActivityOpenUIProps }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const lastParsedProps = useRef<SearchActivityOpenUIProps | null>(null);
	const parsed = searchActivityPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;
	if (parsed.success) lastParsedProps.current = parsed.data;
	const data = lastParsedProps.current;
	if (!data) return null;
	return createElement(SearchActivity, {
		state: data.state,
		sources: data.sources,
		query: data.query ?? undefined,
		sourceCount: data.sourceCount ?? undefined,
		status: data.status ?? undefined,
		findings: streaming ? data.findings?.slice(0, -1) : (data.findings ?? undefined),
		locale,
	});
}

export const SearchActivityOpenUI: OpenUIComponentDefinition = defineComponent({
	...SearchActivityOpenUISpec,
	component: SearchActivityOpenUIView,
});

registerComponent(SearchActivityOpenUI);
