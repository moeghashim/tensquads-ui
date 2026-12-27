"use client";

import { Renderer, type RendererProps } from "@openuidev/react-lang";
import { type JSX, useMemo, useState } from "react";
import type { Locale } from "../schemas/index.js";
import { type ActionHandler, ActionHandlerContext } from "./action-handler.js";
import { createFieldTracker, FieldTrackerContext } from "./form-fields.js";
import { createTensquadsLibrary } from "./library.js";
import { OpenUILocaleContext } from "./locale.js";
import { prepareProgram } from "./prepare-program.js";

export type TensquadsRendererProps = Omit<RendererProps, "response" | "library" | "onAction"> & {
	stream: string | null;
	locale?: Locale;
	onAction?: ActionHandler;
};

const schemas = new WeakMap<object, ReturnType<ReturnType<typeof createTensquadsLibrary>["toJSONSchema"]>>();

export function TensquadsRenderer({ stream, locale = "en", onAction, ...props }: TensquadsRendererProps): JSX.Element {
	const library = createTensquadsLibrary(locale);
	const streaming = Boolean(props.isStreaming);
	const response = useMemo(() => {
		if (stream === null) return null;
		let schema = schemas.get(library);
		if (!schema) {
			schema = library.toJSONSchema();
			schemas.set(library, schema);
		}
		return prepareProgram(stream, schema, { streaming });
	}, [stream, library, streaming]);
	const [fields] = useState(createFieldTracker);
	const submit: ActionHandler | undefined =
		onAction && ((event) => onAction({ ...event, formState: fields.filter(event.formState) }));
	return (
		<ActionHandlerContext value={onAction}>
			<FieldTrackerContext value={fields}>
				<OpenUILocaleContext value={locale}>
					<Renderer {...props} onAction={submit} response={response} library={library} />
				</OpenUILocaleContext>
			</FieldTrackerContext>
		</ActionHandlerContext>
	);
}
