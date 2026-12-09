import { ICON_PATHS, type IconName } from "./icons.js";

export type { IconProps, IconSize } from "./Icon.js";
export { Icon } from "./Icon.js";
export type { IconName } from "./icons.js";

export const ICON_NAMES: readonly IconName[] = Object.freeze(Object.keys(ICON_PATHS) as IconName[]);
