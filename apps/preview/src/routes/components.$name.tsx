import { createFileRoute, Link, notFound, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { getRegisteredComponents, TensquadsRenderer } from "@tensquads/ui/openui";
import { useEffect, useRef, useState } from "react";
import { ApprovalCard } from "../../../../packages/ui/src/react/ApprovalCard/ApprovalCard";
import { Badge, type BadgeTone } from "../../../../packages/ui/src/react/Badge/Badge";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { Canvas, type CanvasHandle } from "../../../../packages/ui/src/react/Canvas/Canvas";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import {
	Chat,
	ChatComposer,
	ChatHeader,
	ChatLog,
	ChatStep,
	ChatUserMessage,
} from "../../../../packages/ui/src/react/Chat/Chat";
import { useChat } from "../../../../packages/ui/src/react/Chat/useChat";
import { ChatReply } from "../../../../packages/ui/src/react/ChatReply/ChatReply";
import { Chip } from "../../../../packages/ui/src/react/Chip/Chip";
import { CommandPalette } from "../../../../packages/ui/src/react/CommandPalette/CommandPalette";
import {
	DataTable,
	EntityCell,
	PersonCell,
	StackCell,
	StatusCell,
} from "../../../../packages/ui/src/react/DataTable/DataTable";
import {
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from "../../../../packages/ui/src/react/Dialog/Dialog";
import { EmptyState } from "../../../../packages/ui/src/react/EmptyState/EmptyState";
import { Field, FieldDescription, FieldError, FieldLabel } from "../../../../packages/ui/src/react/Field/Field";
import { Input } from "../../../../packages/ui/src/react/Input/Input";
import { Inspector } from "../../../../packages/ui/src/react/Inspector/Inspector";
import {
	Menu,
	MenuCheckboxItem,
	MenuContent,
	MenuItem,
	MenuItemIcon,
	MenuItemIndicator,
	MenuRadioGroup,
	MenuRadioItem,
	MenuSeparator,
	MenuTrigger,
} from "../../../../packages/ui/src/react/Menu/Menu";
import { Node } from "../../../../packages/ui/src/react/Node/Node";
import { OwnerMessageView } from "../../../../packages/ui/src/react/OwnerMessage/OwnerMessage";
import { PageHeader } from "../../../../packages/ui/src/react/PageHeader/PageHeader";
import { DEFAULT_PALETTE_SECTIONS, Palette } from "../../../../packages/ui/src/react/Palette/Palette";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../../../../packages/ui/src/react/SegmentedControl/SegmentedControl";
import {
	Sidebar,
	SidebarAgent,
	SidebarBrand,
	SidebarItem,
	SidebarSection,
	SidebarUser,
} from "../../../../packages/ui/src/react/Sidebar/Sidebar";
import {
	Squadmate,
	squadmateCharacterName,
	squadmateStateLabel,
} from "../../../../packages/ui/src/react/Squadmate/Squadmate";
import { StatTile } from "../../../../packages/ui/src/react/StatTile/StatTile";
import { Switch, SwitchThumb } from "../../../../packages/ui/src/react/Switch/Switch";
import { ThemeToggle } from "../../../../packages/ui/src/react/ThemeToggle/ThemeToggle";
import { Toolbar, type ToolbarItem } from "../../../../packages/ui/src/react/Toolbar/Toolbar";
import {
	Tooltip,
	TooltipArrow,
	TooltipContent,
	TooltipShortcut,
	TooltipTrigger,
} from "../../../../packages/ui/src/react/Tooltip/Tooltip";
import { AGENT_ROLE_TO_SLUG, type AgentState } from "../../../../packages/ui/src/schemas";
import type { WorkflowGraph } from "../../../../packages/ui/src/schemas/workflow";
import { AGENT_LOOP_STATES, SQUADMATES } from "../../../../packages/ui/src/squadmates";
import { componentDocumentName } from "../catalog-groups";
import {
	AutocompletePreview,
	CheckboxPreview,
	ComboboxPreview,
	RadioPreview,
	RatingPreview,
	SelectPreview,
	SliderPreview,
} from "../components/choice-previews";
import { CopyCodeButton } from "../components/copy-code-button";
import { DateRangePreview } from "../components/date-range-preview";
import { MarkdownDocument } from "../components/docs/markdown-document";
import { AlertDialogPreview, DrawerPreview, HoverCardPreview, PopoverPreview } from "../components/overlay-previews";
import {
	FileInputPreview,
	NumberInputPreview,
	OtpInputPreview,
	PasswordInputPreview,
	TextareaPreview,
	TimeInputPreview,
	TokenInputPreview,
} from "../components/text-entry-previews";
