import { createLibrary, defineComponent, type Library } from "@openuidev/lang-core";
import type { z } from "zod/v4";
import { AccordionOpenUISpec } from "../../react/Accordion/Accordion.openui.schema.js";
import { ActivityFeedOpenUISpec } from "../../react/ActivityFeed/ActivityFeed.openui.schema.js";
import { AgentRunOpenUISpec } from "../../react/AgentRun/AgentRun.openui.schema.js";
import { AlertBannerOpenUISpec } from "../../react/AlertBanner/AlertBanner.openui.schema.js";
import { AlertDialogOpenUISpec } from "../../react/AlertDialog/AlertDialog.openui.schema.js";
import { ApprovalCardOpenUISpec } from "../../react/ApprovalCard/ApprovalCard.openui.schema.js";
import { AreaMapOpenUISpec } from "../../react/AreaMap/AreaMap.openui.schema.js";
import { AutocompleteOpenUISpec } from "../../react/Autocomplete/Autocomplete.openui.schema.js";
import { AvatarOpenUISpec } from "../../react/Avatar/Avatar.openui.schema.js";
import { AvatarStackOpenUISpec } from "../../react/AvatarStack/AvatarStack.openui.schema.js";
import { BadgeOpenUISpec } from "../../react/Badge/Badge.openui.schema.js";
import { BarChartOpenUISpec } from "../../react/BarChart/BarChart.openui.schema.js";
import { BarsOpenUISpec } from "../../react/Bars/Bars.openui.schema.js";
import { BreadcrumbsOpenUISpec } from "../../react/Breadcrumbs/Breadcrumbs.openui.schema.js";
import { BuildStatusOpenUISpec } from "../../react/BuildStatus/BuildStatus.openui.schema.js";
import { BulkGenerationOpenUISpec } from "../../react/BulkGeneration/BulkGeneration.openui.schema.js";
import { ButtonOpenUISpec } from "../../react/Button/Button.openui.schema.js";
import { CardOpenUISpec } from "../../react/Card/Card.openui.schema.js";
import { ChatLauncherOpenUISpec } from "../../react/ChatLauncher/ChatLauncher.openui.schema.js";
import { CheckboxOpenUISpec } from "../../react/Checkbox/Checkbox.openui.schema.js";
import { ChipOpenUISpec } from "../../react/Chip/Chip.openui.schema.js";
import { CitationOpenUISpec } from "../../react/Citation/Citation.openui.schema.js";
import { CodeBlockOpenUISpec } from "../../react/CodeBlock/CodeBlock.openui.schema.js";
import { ComboboxOpenUISpec } from "../../react/Combobox/Combobox.openui.schema.js";
import { CompetitorMapOpenUISpec } from "../../react/CompetitorMap/CompetitorMap.openui.schema.js";
import { CopyButtonOpenUISpec } from "../../react/CopyButton/CopyButton.openui.schema.js";
import { CopyFieldOpenUISpec } from "../../react/CopyField/CopyField.openui.schema.js";
import { CurrencyInputOpenUISpec } from "../../react/CurrencyInput/CurrencyInput.openui.schema.js";
import { DataTableOpenUISpec } from "../../react/DataTable/DataTable.openui.schema.js";
import { DateRangePickerOpenUISpec } from "../../react/DateRangePicker/DateRangePicker.openui.schema.js";
import { DialogOpenUISpec } from "../../react/Dialog/Dialog.openui.schema.js";
import { DistributionOpenUISpec } from "../../react/Distribution/Distribution.openui.schema.js";
import { DrawerOpenUISpec } from "../../react/Drawer/Drawer.openui.schema.js";
import { EmptyStateOpenUISpec } from "../../react/EmptyState/EmptyState.openui.schema.js";
import { FieldOpenUISpec } from "../../react/Field/Field.openui.schema.js";
import { FileInputOpenUISpec } from "../../react/FileInput/FileInput.openui.schema.js";
import { FormOpenUISpec } from "../../react/Form/Form.openui.schema.js";
import { GenerationQueueOpenUISpec } from "../../react/GenerationQueue/GenerationQueue.openui.schema.js";
import { GoalCardOpenUISpec } from "../../react/GoalCard/GoalCard.openui.schema.js";
import { HoursGridOpenUISpec } from "../../react/HoursGrid/HoursGrid.openui.schema.js";
import { HoverCardOpenUISpec } from "../../react/HoverCard/HoverCard.openui.schema.js";
import { InputOpenUISpec } from "../../react/Input/Input.openui.schema.js";
import { InsightCardOpenUISpec } from "../../react/InsightCard/InsightCard.openui.schema.js";
import { KbdOpenUISpec } from "../../react/Kbd/Kbd.openui.schema.js";
import { LineChartOpenUISpec } from "../../react/LineChart/LineChart.openui.schema.js";
import { LiveRunsOpenUISpec } from "../../react/LiveRuns/LiveRuns.openui.schema.js";
import { MenuOpenUISpec } from "../../react/Menu/Menu.openui.schema.js";
import { MeterOpenUISpec } from "../../react/Meter/Meter.openui.schema.js";
import { NumberInputOpenUISpec } from "../../react/NumberInput/NumberInput.openui.schema.js";
import { PageHeaderOpenUISpec } from "../../react/PageHeader/PageHeader.openui.schema.js";
import { PaginationOpenUISpec } from "../../react/Pagination/Pagination.openui.schema.js";
import { PhoneInputOpenUISpec } from "../../react/PhoneInput/PhoneInput.openui.schema.js";
import { PopoverOpenUISpec } from "../../react/Popover/Popover.openui.schema.js";
import { ProgressOpenUISpec } from "../../react/Progress/Progress.openui.schema.js";
import { RadioOpenUISpec } from "../../react/Radio/Radio.openui.schema.js";
import { RatingOpenUISpec } from "../../react/Rating/Rating.openui.schema.js";
import { RecordTableOpenUISpec } from "../../react/RecordTable/RecordTable.openui.schema.js";
import { ReportCardOpenUISpec } from "../../react/ReportCard/ReportCard.openui.schema.js";
import { RollingNumberOpenUISpec } from "../../react/RollingNumber/RollingNumber.openui.schema.js";
import { RunWaterfallOpenUISpec } from "../../react/RunWaterfall/RunWaterfall.openui.schema.js";
import { ScatterPlotOpenUISpec } from "../../react/ScatterPlot/ScatterPlot.openui.schema.js";
import { SearchActivityOpenUISpec } from "../../react/SearchActivity/SearchActivity.openui.schema.js";
import { SegmentedControlOpenUISpec } from "../../react/SegmentedControl/SegmentedControl.openui.schema.js";
import { SelectOpenUISpec } from "../../react/Select/Select.openui.schema.js";
import { SiteBuildMapOpenUISpec } from "../../react/SiteBuildMap/SiteBuildMap.openui.schema.js";
import { SkeletonOpenUISpec } from "../../react/Skeleton/Skeleton.openui.schema.js";
import { SliderOpenUISpec } from "../../react/Slider/Slider.openui.schema.js";
import { SplitButtonOpenUISpec } from "../../react/SplitButton/SplitButton.openui.schema.js";
import { SquadmateOpenUISpec } from "../../react/Squadmate/Squadmate.openui.schema.js";
import { StageTrackOpenUISpec } from "../../react/StageTrack/StageTrack.openui.schema.js";
import { StarterCardsOpenUISpec } from "../../react/StarterCards/StarterCards.openui.schema.js";
import { StatTileOpenUISpec } from "../../react/StatTile/StatTile.openui.schema.js";
import { StatusIconOpenUISpec } from "../../react/StatusIcon/StatusIcon.openui.schema.js";
import { SuggestionsOpenUISpec } from "../../react/Suggestions/Suggestions.openui.schema.js";
import { SwitchOpenUISpec } from "../../react/Switch/Switch.openui.schema.js";
import { TabsOpenUISpec } from "../../react/Tabs/Tabs.openui.schema.js";
import { TaskQueueOpenUISpec } from "../../react/TaskQueue/TaskQueue.openui.schema.js";
import { TextareaOpenUISpec } from "../../react/Textarea/Textarea.openui.schema.js";
import { TimeInputOpenUISpec } from "../../react/TimeInput/TimeInput.openui.schema.js";
import { TimelineOpenUISpec } from "../../react/Timeline/Timeline.openui.schema.js";
import { TokenInputOpenUISpec } from "../../react/TokenInput/TokenInput.openui.schema.js";
import { TooltipOpenUISpec } from "../../react/Tooltip/Tooltip.openui.schema.js";
import { TreeOpenUISpec } from "../../react/Tree/Tree.openui.schema.js";
import { VideoPlayerOpenUISpec } from "../../react/VideoPlayer/VideoPlayer.openui.schema.js";
import { WebsiteBuildFrameOpenUISpec } from "../../react/WebsiteBuildFrame/WebsiteBuildFrame.openui.schema.js";
import { WorkflowCardOpenUISpec } from "../../react/WorkflowCard/WorkflowCard.openui.schema.js";
import type { Locale } from "../../schemas/index.js";

export type OpenUIServerComponentSpec = {
	readonly name: string;
	readonly description: string;
	// biome-ignore lint/suspicious/noExplicitAny: OpenUI definitions carry heterogeneous zod prop schemas.
	readonly props: z.ZodObject<any>;
};

const SERVER_COMPONENT_SPECS: readonly OpenUIServerComponentSpec[] = [
	AccordionOpenUISpec,
	ActivityFeedOpenUISpec,
	AlertBannerOpenUISpec,
	AlertDialogOpenUISpec,
	ApprovalCardOpenUISpec,
	AutocompleteOpenUISpec,
	BadgeOpenUISpec,
	BarChartOpenUISpec,
	BarsOpenUISpec,
	BreadcrumbsOpenUISpec,
	BuildStatusOpenUISpec,
	ButtonOpenUISpec,
	CardOpenUISpec,
	BulkGenerationOpenUISpec,
	ChatLauncherOpenUISpec,
	CheckboxOpenUISpec,
	ChipOpenUISpec,
	CitationOpenUISpec,
	CodeBlockOpenUISpec,
	ComboboxOpenUISpec,
	AreaMapOpenUISpec,
	CompetitorMapOpenUISpec,
	CopyButtonOpenUISpec,
	CopyFieldOpenUISpec,
	CurrencyInputOpenUISpec,
	DataTableOpenUISpec,
	DateRangePickerOpenUISpec,
	DialogOpenUISpec,
	DistributionOpenUISpec,
	DrawerOpenUISpec,
	EmptyStateOpenUISpec,
	FieldOpenUISpec,
	FileInputOpenUISpec,
	FormOpenUISpec,
	HoverCardOpenUISpec,
	HoursGridOpenUISpec,
	InputOpenUISpec,
	InsightCardOpenUISpec,
	KbdOpenUISpec,
	MenuOpenUISpec,
	MeterOpenUISpec,
	NumberInputOpenUISpec,
	PageHeaderOpenUISpec,
	PaginationOpenUISpec,
	PhoneInputOpenUISpec,
	PopoverOpenUISpec,
	RadioOpenUISpec,
	RatingOpenUISpec,
	ReportCardOpenUISpec,
	RecordTableOpenUISpec,
	RollingNumberOpenUISpec,
	ScatterPlotOpenUISpec,
	SearchActivityOpenUISpec,
	SegmentedControlOpenUISpec,
	SelectOpenUISpec,
	SiteBuildMapOpenUISpec,
	SkeletonOpenUISpec,
	SliderOpenUISpec,
	SplitButtonOpenUISpec,
	SquadmateOpenUISpec,
	StageTrackOpenUISpec,
	StarterCardsOpenUISpec,
	StatTileOpenUISpec,
	StatusIconOpenUISpec,
	SuggestionsOpenUISpec,
	SwitchOpenUISpec,
	TabsOpenUISpec,
	TextareaOpenUISpec,
	TimeInputOpenUISpec,
	TokenInputOpenUISpec,
	TooltipOpenUISpec,
	GenerationQueueOpenUISpec,
	TreeOpenUISpec,
	VideoPlayerOpenUISpec,
	WorkflowCardOpenUISpec,
	AvatarOpenUISpec,
	AvatarStackOpenUISpec,
	ProgressOpenUISpec,
	RunWaterfallOpenUISpec,
	TimelineOpenUISpec,
	AgentRunOpenUISpec,
	GoalCardOpenUISpec,
	LineChartOpenUISpec,
	LiveRunsOpenUISpec,
	TaskQueueOpenUISpec,
	WebsiteBuildFrameOpenUISpec,
];

const serverLibraries = new Map<Locale, Library<null>>();

export function getServerComponentSpecs(): readonly OpenUIServerComponentSpec[] {
	return SERVER_COMPONENT_SPECS;
}

export function createServerLibrary(locale: Locale): Library<null> {
	const cached = serverLibraries.get(locale);
	if (cached) return cached;
	const components = SERVER_COMPONENT_SPECS.map((spec) =>
		defineComponent({
			name: spec.name,
			description: spec.description,
			props: spec.props,
			component: null,
		}),
	);
	const library = createLibrary({ components });
	serverLibraries.set(locale, library);
	return library;
}
