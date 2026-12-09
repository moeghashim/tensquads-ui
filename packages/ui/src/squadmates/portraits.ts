import type { AgentSlug } from "../schemas/index.js";

export type SquadmatePortraitSet = {
	readonly bust: {
		readonly x1: string;
		readonly x2: string;
	};
	readonly full: {
		readonly x1: string;
		readonly x2: string;
	};
};

// Static string literals inside new URL(..., import.meta.url) let Vite and webpack 5 resolve and emit every crop.
export const SQUADMATE_PORTRAITS: Record<AgentSlug, SquadmatePortraitSet> = {
	petra: {
		bust: {
			x1: new URL("./portraits/petra-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/petra-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/petra-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/petra-full-320.webp", import.meta.url).href,
		},
	},
	pisa: {
		bust: {
			x1: new URL("./portraits/pisa-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/pisa-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/pisa-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/pisa-full-320.webp", import.meta.url).href,
		},
	},
	kyoto: {
		bust: {
			x1: new URL("./portraits/kyoto-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/kyoto-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/kyoto-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/kyoto-full-320.webp", import.meta.url).href,
		},
	},
	rio: {
		bust: {
			x1: new URL("./portraits/rio-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/rio-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/rio-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/rio-full-320.webp", import.meta.url).href,
		},
	},
	zurich: {
		bust: {
			x1: new URL("./portraits/zurich-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/zurich-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/zurich-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/zurich-full-320.webp", import.meta.url).href,
		},
	},
	giza: {
		bust: {
			x1: new URL("./portraits/giza-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/giza-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/giza-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/giza-full-320.webp", import.meta.url).href,
		},
	},
	machu: {
		bust: {
			x1: new URL("./portraits/machu-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/machu-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/machu-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/machu-full-320.webp", import.meta.url).href,
		},
	},
	angkor: {
		bust: {
			x1: new URL("./portraits/angkor-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/angkor-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/angkor-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/angkor-full-320.webp", import.meta.url).href,
		},
	},
	delphi: {
		bust: {
			x1: new URL("./portraits/delphi-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/delphi-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/delphi-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/delphi-full-320.webp", import.meta.url).href,
		},
	},
	sydney: {
		bust: {
			x1: new URL("./portraits/sydney-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/sydney-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/sydney-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/sydney-full-320.webp", import.meta.url).href,
		},
	},
	greenwich: {
		bust: {
			x1: new URL("./portraits/greenwich-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/greenwich-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/greenwich-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/greenwich-full-320.webp", import.meta.url).href,
		},
	},
	alexandria: {
		bust: {
			x1: new URL("./portraits/alexandria-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/alexandria-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/alexandria-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/alexandria-full-320.webp", import.meta.url).href,
		},
	},
	venice: {
		bust: {
			x1: new URL("./portraits/venice-bust-64.webp", import.meta.url).href,
			x2: new URL("./portraits/venice-bust-128.webp", import.meta.url).href,
		},
		full: {
			x1: new URL("./portraits/venice-full-160.webp", import.meta.url).href,
			x2: new URL("./portraits/venice-full-320.webp", import.meta.url).href,
		},
	},
};
