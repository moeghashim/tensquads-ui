export const catalogGroups = {
	actions: ["Button", "Menu", "Tooltip", "Chip", "SegmentedControl"],
	forms: ["Input", "Field", "DateRangePicker", "Switch", "Form"],
	feedback: ["Badge", "Dialog", "EmptyState", "Progress", "Toast"],
	data: ["StatTile", "BarChart", "Bars", "Distribution", "DataTable", "Card", "Timeline"],
	chat: [
		"Chat",
		"ChatReply",
		"ChatLauncher",
		"AgentRun",
		"ApprovalCard",
		"OwnerMessageView",
		"Squadmate",
		"Avatar",
		"AvatarStack",
		"RunWaterfall",
	],
	app: ["PageHeader", "Sidebar", "ThemeToggle", "Toolbar", "CommandPalette"],
	workflow: ["Node", "Canvas", "Palette", "Inspector", "MiniMap", "WorkflowCard"],
} as const;

export type ComponentName = (typeof catalogGroups)[keyof typeof catalogGroups][number];

export const reactOnlyComponents = [
	"Canvas",
	"Chat",
	"ChatReply",
	"CommandPalette",
	"Inspector",
	"MiniMap",
	"Node",
	"OwnerMessageView",
	"Palette",
	"Sidebar",
	"ThemeToggle",
	"Toast",
	"Toolbar",
] as const satisfies readonly ComponentName[];

export function componentDocumentName(name: string) {
	return name === "OwnerMessageView" ? "OwnerMessage" : name;
}
