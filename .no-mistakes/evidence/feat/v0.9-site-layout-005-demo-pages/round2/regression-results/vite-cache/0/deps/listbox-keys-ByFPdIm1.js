import { n as idPart } from "./attrs-CvYLpGET.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-keys.js
var SELECT_ALL = "\0select-all";
var selectAllKey = (group) => group === void 0 ? SELECT_ALL : `${SELECT_ALL}:${group}`;
var isSelectAll = (key) => key.startsWith(SELECT_ALL);
function optionId(id, key) {
	if (!key.startsWith("\0")) return `${id}-option-${idPart(key)}`;
	return `${id}-${key.slice(1).replace(/[^\w-]/g, "-")}`;
}
//#endregion
export { selectAllKey as i, isSelectAll as n, optionId as r, SELECT_ALL as t };

//# sourceMappingURL=listbox-keys-ByFPdIm1.js.map