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
	forms: ["Input", "Field", "DateRangePicker", "Switch", "Form"],
	feedback: ["Badge", "Dialog", "EmptyState"],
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
