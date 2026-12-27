"use client";

import { Renderer, type RendererProps } from "@openuidev/react-lang";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "../schemas/index.js";
import { type ActionHandler, ActionHandlerContext } from "./action-handler.js";
import { hasRejectedComponent } from "./define-component.js";
import { createFieldTracker, FieldTrackerContext } from "./form-fields.js";
import { createTensquadsLibrary } from "./library.js";
import { OpenUILocaleContext } from "./locale.js";
import { preparer } from "./prepare-program.js";
import { UNSENT_LINES, UnsentContext, useProgramNote } from "./unfinished.js";

export type TensquadsRendererProps = Omit<RendererProps, "response" | "library" | "onAction"> & {
	stream: string | null;
	locale?: Locale;
	onAction?: ActionHandler;
};

const schemas = new WeakMap<object, ReturnType<ReturnType<typeof createTensquadsLibrary>["toJSONSchema"]>>();

export function TensquadsRenderer(props: TensquadsRendererProps): JSX.Element {
	return <ProgramRenderer {...props} closed />;
}

export function ProgramRenderer({
	stream,
	locale = "en",
	onAction,
	closed,
	locked = false,
	...props
}: TensquadsRendererProps & { closed: boolean; locked?: boolean }): JSX.Element {
	const library = createTensquadsLibrary(locale);
	const streaming = Boolean(props.isStreaming);
	const prepared = useMemo(() => {
		if (stream === null) return { program: null, damaged: false, undefinedNames: [] };
		let schema = schemas.get(library);
		if (!schema) {
			schema = library.toJSONSchema();
			schemas.set(library, schema);
		}
		const result = preparer(schema).read(stream, { streaming });
		return {
			...result,
			damaged: result.damaged || hasRejectedComponent(result.root, library.components),
		};
	}, [stream, library, streaming]);
	const damaged = prepared.damaged || (!streaming && !closed);
	const note = useProgramNote(damaged, locked);
	const [fields] = useState(createFieldTracker);
	// The one guard: every component sends through this.
	const send: ActionHandler | undefined =
		onAction &&
		((event) => {
			if (locked || streaming || damaged) return false;
			return onAction({ ...event, formState: fields.filter(event.formState, event.formName) });
		});
	const { undefinedNames } = prepared;
	const onError = useRef(props.onError);
	onError.current = props.onError;
	useEffect(() => {
		if (!undefinedNames.length) return;
		onError.current?.([
			{
				source: "parser",
				code: "parse-failed",
				message: `Nothing defines ${undefinedNames.join(", ")}.`,
			},
		]);
	}, [undefinedNames]);
	// A finished program that only names what it needs says nothing true, so it draws nothing.
	if (undefinedNames.length) return <></>;
	return (
		<ActionHandlerContext value={send}>
			<FieldTrackerContext value={fields}>
				<OpenUILocaleContext value={locale}>
					<UnsentContext value={note}>
						<Renderer {...props} onAction={send} response={prepared.program} library={library} />
						{note.noteId && (
							<p id={note.noteId} className="ts-form__unsent">
								{UNSENT_LINES.part[locale]}
							</p>
						)}
					</UnsentContext>
				</OpenUILocaleContext>
			</FieldTrackerContext>
		</ActionHandlerContext>
	);
}
