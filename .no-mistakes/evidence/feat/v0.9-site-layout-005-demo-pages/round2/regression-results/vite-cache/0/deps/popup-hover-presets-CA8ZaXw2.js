import { a as placement, c as styleReset, i as hoverOpening, r as focusOpening, t as createPopupPayload, u as warmGroup } from "./popup-payload-B4B3am1_.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/popup-hover-presets.js
var tooltipPreset = {
	payload: createPopupPayload,
	behavior: "tooltip",
	role: "tooltip",
	side: "top",
	delay: 600,
	closeDelay: 0,
	focusDelay: 0,
	placement,
	hover: hoverOpening,
	focus: focusOpening,
	group: warmGroup,
	resetStyles: styleReset
};
var hoverCardPreset = {
	payload: createPopupPayload,
	behavior: "hoverCard",
	delay: 600,
	closeDelay: 300,
	placement,
	hover: hoverOpening,
	focus: focusOpening,
	resetStyles: styleReset
};
//#endregion
export { tooltipPreset as n, hoverCardPreset as t };

//# sourceMappingURL=popup-hover-presets-CA8ZaXw2.js.map