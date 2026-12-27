"use client";

// ESM evaluates this dependency before the re-export below.
import "./disable-auto-mount.js";

export {
	type ComponentRenderer,
	createLibrary,
	type DefinedComponent,
	defineComponent,
	FormNameContext,
	Renderer,
	type RendererProps,
	useFormName,
	useGetFieldValue,
	useIsStreaming,
	useRenderNode,
	useSetFieldValue,
	useTriggerAction,
} from "@openuidev/react-lang";
