export const catalogGroups = {
	actions: ["Button", "Menu", "Tooltip", "Chip", "SegmentedControl"],
	forms: [
		"Autocomplete",
		"Checkbox",
		"Combobox",
		"DateRangePicker",
		"Field",
		"FileInput",
		"Form",
		"Input",
		"NumberInput",
		"OtpInput",
		"PasswordInput",
		"Radio",
		"Rating",
		"Select",
		"Slider",
		"Switch",
		"Textarea",
		"TimeInput",
		"TokenInput",
	],
	feedback: ["AlertDialog", "Badge", "Dialog", "Drawer", "EmptyState", "HoverCard", "Popover"],
	data: ["StatTile", "BarChart", "Bars", "Distribution", "DataTable", "Card"],
	chat: ["Chat", "ChatReply", "ChatLauncher", "ApprovalCard", "OwnerMessageView", "Squadmate"],
	app: [
		"Accordion",
		"Breadcrumbs",
		"CommandPalette",
		"PageHeader",
		"Pagination",
		"Sidebar",
		"Tabs",
		"ThemeToggle",
		"Toolbar",
		"Tree",
	],
	workflow: ["Node", "Canvas", "Palette", "Inspector", "MiniMap", "WorkflowCard"],
} as const;

export type ComponentName = (typeof catalogGroups)[keyof typeof catalogGroups][number];

export function componentDocumentName(name: string) {
	return name === "OwnerMessageView" ? "OwnerMessage" : name;
}
