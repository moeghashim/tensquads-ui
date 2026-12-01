import "../react/Button/Button.openui.js";
import "../react/Badge/Badge.openui.js";
import "../react/Dialog/Dialog.openui.js";
import "../react/Field/Field.openui.js";
import "../react/Form/Form.openui.js";
import "../react/Input/Input.openui.js";
import "../react/DateRangePicker/DateRangePicker.openui.js";
import "../react/Chip/Chip.openui.js";
import "../react/Squadmate/Squadmate.openui.js";
import "../react/Menu/Menu.openui.js";
import "../react/Switch/Switch.openui.js";
import "../react/SegmentedControl/SegmentedControl.openui.js";
import "../react/Tooltip/Tooltip.openui.js";
import "../react/Card/Card.openui.js";
import "../react/PageHeader/PageHeader.openui.js";
import "../react/StatTile/StatTile.openui.js";
import "../react/BarChart/BarChart.openui.js";
import "../react/Bars/Bars.openui.js";
import "../react/Distribution/Distribution.openui.js";
import "../react/DataTable/DataTable.openui.js";
import "../react/EmptyState/EmptyState.openui.js";
import "../react/ApprovalCard/ApprovalCard.openui.js";
import "../react/ChatLauncher/ChatLauncher.openui.js";
import "../react/Citation/Citation.openui.js";
import "../react/CodeBlock/CodeBlock.openui.js";
import "../react/CopyButton/CopyButton.openui.js";
import "../react/CopyField/CopyField.openui.js";
import "../react/SplitButton/SplitButton.openui.js";
import "../react/StarterCards/StarterCards.openui.js";
import "../react/Suggestions/Suggestions.openui.js";
import "../react/WorkflowCard/WorkflowCard.openui.js";
import type { DefinedComponent } from "@openuidev/react-lang";
import { getRegisteredDefinitions } from "./registration-store.js";

export function getRegisteredComponents(): readonly DefinedComponent[] {
	return getRegisteredDefinitions();
}
