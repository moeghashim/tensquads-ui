import type { AgentSlug } from "../schemas/index.js";

export type SquadmatePortraitCrop = {
	readonly x1: string;
	readonly x2: string;
};

export type SquadmatePortraitSet = {
	readonly bust: SquadmatePortraitCrop;
	readonly full: SquadmatePortraitCrop;
};

// Static string literals inside new URL(..., import.meta.url) let Vite and webpack 5 resolve and emit every crop.
function defaultPortraitSet(agent: AgentSlug): SquadmatePortraitSet {
	switch (agent) {
		case "petra":
			return {
				bust: {
					x1: new URL("./portraits/petra-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/petra-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/petra-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/petra-full-320.webp", import.meta.url).href,
				},
			};
		case "pisa":
			return {
				bust: {
					x1: new URL("./portraits/pisa-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/pisa-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/pisa-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/pisa-full-320.webp", import.meta.url).href,
				},
			};
		case "kyoto":
			return {
				bust: {
					x1: new URL("./portraits/kyoto-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/kyoto-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/kyoto-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/kyoto-full-320.webp", import.meta.url).href,
				},
			};
		case "rio":
			return {
				bust: {
					x1: new URL("./portraits/rio-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/rio-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/rio-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/rio-full-320.webp", import.meta.url).href,
				},
			};
		case "zurich":
			return {
				bust: {
					x1: new URL("./portraits/zurich-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/zurich-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/zurich-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/zurich-full-320.webp", import.meta.url).href,
				},
			};
		case "giza":
			return {
				bust: {
					x1: new URL("./portraits/giza-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/giza-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/giza-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/giza-full-320.webp", import.meta.url).href,
				},
			};
		case "machu":
			return {
				bust: {
					x1: new URL("./portraits/machu-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/machu-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/machu-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/machu-full-320.webp", import.meta.url).href,
				},
			};
		case "angkor":
			return {
				bust: {
					x1: new URL("./portraits/angkor-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/angkor-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/angkor-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/angkor-full-320.webp", import.meta.url).href,
				},
			};
		case "delphi":
			return {
				bust: {
					x1: new URL("./portraits/delphi-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/delphi-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/delphi-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/delphi-full-320.webp", import.meta.url).href,
				},
			};
		case "sydney":
			return {
				bust: {
					x1: new URL("./portraits/sydney-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/sydney-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/sydney-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/sydney-full-320.webp", import.meta.url).href,
				},
			};
		case "greenwich":
			return {
				bust: {
					x1: new URL("./portraits/greenwich-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/greenwich-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/greenwich-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/greenwich-full-320.webp", import.meta.url).href,
				},
			};
		case "alexandria":
			return {
				bust: {
					x1: new URL("./portraits/alexandria-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/alexandria-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/alexandria-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/alexandria-full-320.webp", import.meta.url).href,
				},
			};
		case "venice":
			return {
				bust: {
					x1: new URL("./portraits/venice-bust-64.webp", import.meta.url).href,
					x2: new URL("./portraits/venice-bust-128.webp", import.meta.url).href,
				},
				full: {
					x1: new URL("./portraits/venice-full-160.webp", import.meta.url).href,
					x2: new URL("./portraits/venice-full-320.webp", import.meta.url).href,
				},
			};
	}
}

export function squadmatePortraitCrop(
	agent: AgentSlug,
	crop: "bust" | "full",
	baseUrl: string | null,
): SquadmatePortraitCrop {
	if (baseUrl !== null) {
		const base = baseUrl.replace(/\/+$/, "");
		if (crop === "bust") {
			return {
				x1: `${base}/${agent}-bust-64.webp`,
				x2: `${base}/${agent}-bust-128.webp`,
			};
		}
		return {
			x1: `${base}/${agent}-full-160.webp`,
			x2: `${base}/${agent}-full-320.webp`,
		};
	}
	return defaultPortraitSet(agent)[crop];
}
