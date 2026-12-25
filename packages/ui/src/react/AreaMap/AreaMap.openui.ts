"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext, useRef, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { AreaMap } from "./AreaMap.js";
import { AreaMapOpenUISpec, areaMapPropsSchema } from "./AreaMap.openui.schema.js";
import { DataContext } from "./context.js";
import { findAreaGap } from "./gap.js";
import { isPoint } from "./geo.js";

type AreaMapOpenUIProps = z.infer<typeof areaMapPropsSchema>;

const EMPTY = {
	en: "This map has no places to show.",
	ar: "لا توجد أماكن لعرضها على هذه الخريطة.",
};

function AreaMapOpenUIView({ props }: { props: AreaMapOpenUIProps }) {
	const locale = useContext(OpenUILocaleContext);
	const data = useContext(DataContext);
	const streaming = useIsStreaming();
	const lastValid = useRef<AreaMapOpenUIProps | null>(null);
	const parsed = areaMapPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;

	// While a stream is open, a list with no known id yet does not replace the last map.
	const resolvePlaces = (value: AreaMapOpenUIProps) =>
		data?.places.filter((item) => isPoint(item) && (!value.placeIds || value.placeIds.includes(item.id))) ?? [];
	let places = parsed.success ? resolvePlaces(parsed.data) : [];
	if (parsed.success && (!streaming || places.length > 0)) lastValid.current = parsed.data;
	else if (lastValid.current) places = resolvePlaces(lastValid.current);
	const value = lastValid.current;

	// A new streamed id replaces the reader's selection. Other changes keep it.
	const [selection, setSelection] = useState<{ streamed: string | null; id: string | null }>({
		streamed: null,
		id: null,
	});
	const streamed = value?.selectedId ?? null;
	if (
		selection.streamed !== streamed &&
		(streamed === null ? !streaming : places.some((item) => item.id === streamed))
	) {
		setSelection({ streamed, id: streamed });
	}

	if (!data || !value || places.length === 0) {
		return streaming ? null : createElement("p", { "data-slot": "area-map-empty" }, EMPTY[locale]);
	}
	const gap = value.gap ? findAreaGap({ spot: data.spot, places, radiusKm: value.radiusKm }) : null;
	return createElement(AreaMap, {
		spot: data.spot,
		places,
		radiusKm: value.radiusKm,
		highlightIds: value.highlightIds,
		gap,
		selectedId: selection.id,
		onSelectedChange: (id: string | null) => setSelection({ ...selection, id }),
		label: value.label ?? undefined,
		locale,
	});
}

export const AreaMapOpenUI: OpenUIComponentDefinition = defineComponent({
	...AreaMapOpenUISpec,
	component: AreaMapOpenUIView,
});

registerComponent(AreaMapOpenUI);
