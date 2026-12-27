"use client";

import { createElement, useContext, useMemo, useRef, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { useIsStreaming } from "../../openui/react-lang.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useHideEmpty } from "../../openui/unfinished.js";
import { AreaMap } from "./AreaMap.js";
import { AreaMapOpenUISpec, areaMapPropsSchema } from "./AreaMap.openui.schema.js";
import { type AreaMapData, DataContext } from "./context.js";
import { findAreaGap } from "./gap.js";
import { isPoint } from "./geo.js";

type AreaMapOpenUIProps = z.infer<typeof areaMapPropsSchema>;

const EMPTY = {
	en: "This map has no places to show.",
	ar: "لا توجد أماكن لعرضها على هذه الخريطة.",
};

function resolvePlaces(data: AreaMapData | null, ids: AreaMapOpenUIProps["placeIds"]) {
	return data?.places.filter((item) => isPoint(item) && (!ids || ids.includes(item.id))) ?? [];
}

function AreaMapOpenUIView({ props }: { props: AreaMapOpenUIProps }) {
	const locale = useContext(OpenUILocaleContext);
	const data = useContext(DataContext);
	const streaming = useIsStreaming();
	const lastValid = useRef<AreaMapOpenUIProps | null>(null);
	const parsed = areaMapPropsSchema.safeParse(props);
	if (!parsed.success && !streaming) throw parsed.error;

	// While a stream is open, a list with no known id yet does not replace the last map.
	const wanted = JSON.stringify(parsed.data?.placeIds ?? null);
	const incoming = useMemo(() => resolvePlaces(data, JSON.parse(wanted)), [data, wanted]);
	const accept = parsed.success && (!streaming || incoming.length > 0);
	if (accept) lastValid.current = parsed.data;
	const value = lastValid.current;
	const places = useMemo(
		() => (accept ? incoming : resolvePlaces(data, value?.placeIds)),
		[accept, incoming, data, value?.placeIds],
	);
	const gap = useMemo(
		() => (data && value?.gap ? findAreaGap({ spot: data.spot, places, radiusKm: value.radiusKm }) : null),
		[data, places, value?.gap, value?.radiusKm],
	);

	// A new streamed id replaces the reader's selection. Other changes keep it.
	const [selection, setSelection] = useState<{ streamed: string | null | undefined; id: string | null }>({
		streamed: undefined,
		id: null,
	});
	const streamed = value?.selectedId;
	if (
		selection.streamed !== streamed &&
		(typeof streamed === "string" ? places.some((item) => item.id === streamed) : !streaming)
	) {
		setSelection({ streamed, id: streamed === undefined ? selection.id : streamed });
	}

	const empty = !data || !value || places.length === 0;
	if (useHideEmpty(empty)) return null;
	if (empty) {
		return createElement("p", { "data-slot": "area-map-empty" }, EMPTY[locale]);
	}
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
