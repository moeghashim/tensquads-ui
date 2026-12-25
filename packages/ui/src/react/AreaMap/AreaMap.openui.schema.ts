import { z } from "zod/v4";

const ids = z.array(z.string()).nullable().optional();

export const areaMapPropsSchema = z.object({
	placeIds: ids.describe("Ids of the places to show, from the list in your instructions. Omit to show every place"),
	radiusKm: z.number().positive().nullable().optional().describe("Radius of the ring around the spot, in kilometres"),
	highlightIds: ids.describe("Ids to keep bright. The other pins dim. Omit to dim nothing; [] dims all"),
	gap: z.boolean().nullable().optional().describe("true shows the largest sector with no place, which is computed"),
	selectedId: z.string().nullable().optional().describe("Id of the place whose details show"),
	label: z.string().nullable().optional().describe("Accessible name for the map region"),
});

export const AreaMapOpenUISpec = {
	name: "AreaMap",
	description:
		"A map of real places around the owner's spot, with a distance ring, highlights and the gap. The host already has every coordinate: use only the place ids listed in your instructions, and never state a latitude, a longitude or an address.",
	props: areaMapPropsSchema,
};
