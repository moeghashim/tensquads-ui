import { getRegisteredComponents } from "../../../packages/ui/src/openui";

import type { ComponentName } from "./catalog-groups";

export { type ComponentName, catalogGroups } from "./catalog-groups";

export const openUIComponents = new Map(getRegisteredComponents().map(({ name, description }) => [name, description]));

export const reactOnlyComponents = [
	"BranchSwitcher",
	"Canvas",
	"Chat",
	"ChatReply",
	"CommandPalette",
	"Feedback",
	"InlineEdit",
	"Inspector",
	"MiniMap",
	"Node",
	"OtpInput",
	"OwnerMessageView",
	"PasswordInput",
	"Palette",
	"Sidebar",
	"ThemeToggle",
	"Toolbar",
] as const satisfies readonly ComponentName[];
