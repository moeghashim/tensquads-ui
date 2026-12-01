export const catalogGroups = {
	actions: [
		"Button",
		"Chip",
		"CodeBlock",
		"CopyButton",
		"CopyField",
		"InlineEdit",
		"Menu",
		"SegmentedControl",
		"SplitButton",
		"Tooltip",
	],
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
	chat: [
		"ApprovalCard",
		"BranchSwitcher",
		"Chat",
		"ChatLauncher",
		"ChatReply",
		"Citation",
		"Feedback",
		"OwnerMessageView",
		"Squadmate",
		"StarterCards",
		"Suggestions",
	],
	app: ["PageHeader", "Sidebar", "ThemeToggle", "Toolbar", "CommandPalette"],
	workflow: ["Node", "Canvas", "Palette", "Inspector", "MiniMap", "WorkflowCard"],
} as const;

export type ComponentName = (typeof catalogGroups)[keyof typeof catalogGroups][number];

export function componentDocumentName(name: string) {
	return name === "OwnerMessageView" ? "OwnerMessage" : name;
}
