"use client";

import { Renderer, type RendererProps } from "@openuidev/react-lang";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "../schemas/index.js";
import { type ActionHandler, ActionHandlerContext } from "./action-handler.js";
import { createFieldTracker, FieldTrackerContext } from "./form-fields.js";
import { createTensquadsLibrary } from "./library.js";
import { OpenUILocaleContext } from "./locale.js";
import { preparer } from "./prepare-program.js";
import { isUnsent, NOTHING_UNSENT, UnsentContext } from "./unfinished.js";

export type TensquadsRendererProps = Omit<RendererProps, "response" | "library" | "onAction"> & {
	stream: string | null;
	locale?: Locale;
	onAction?: ActionHandler;
};

const schemas = new WeakMap<object, ReturnType<ReturnType<typeof createTensquadsLibrary>["toJSONSchema"]>>();

export function TensquadsRenderer({ stream, locale = "en", onAction, ...props }: TensquadsRendererProps): JSX.Element {
	const library = createTensquadsLibrary(locale);
	const streaming = Boolean(props.isStreaming);
	const prepared = useMemo(() => {
		if (stream === null) return { program: null, unsent: NOTHING_UNSENT, undefinedNames: [] };
		let schema = schemas.get(library);
		if (!schema) {
			schema = library.toJSONSchema();
			schemas.set(library, schema);
		}
		return preparer(schema).read(stream, { streaming });
	}, [stream, library, streaming]);
	const [fields] = useState(createFieldTracker);
	// The one guard: every component sends through this.
	const send: ActionHandler | undefined =
		onAction &&
		((event) => {
			if (isUnsent(prepared.unsent, event.formName)) return false;
			return onAction({ ...event, formState: fields.filter(event.formState) });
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
					<UnsentContext value={prepared.unsent}>
						<Renderer {...props} onAction={send} response={prepared.program} library={library} />
					</UnsentContext>
				</OpenUILocaleContext>
			</FieldTrackerContext>
		</ActionHandlerContext>
	);
}
