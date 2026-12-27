"use client";

import { Renderer, type RendererProps } from "@openuidev/react-lang";
import { type JSX, useMemo, useState } from "react";
import type { Locale } from "../schemas/index.js";
import { type ActionHandler, ActionHandlerContext } from "./action-handler.js";
import { createFieldTracker, FieldTrackerContext } from "./form-fields.js";
import { createTensquadsLibrary } from "./library.js";
import { OpenUILocaleContext } from "./locale.js";
import { preparer } from "./prepare-program.js";
import { UnfinishedContext } from "./unfinished.js";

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
		if (stream === null) return { program: null, unfinished: false };
		let schema = schemas.get(library);
		if (!schema) {
			schema = library.toJSONSchema();
			schemas.set(library, schema);
		}
		return preparer(schema).read(stream, { streaming });
	}, [stream, library, streaming]);
	const [fields] = useState(createFieldTracker);
	const submit: ActionHandler | undefined =
		onAction &&
		((event) => {
			// A form of a program that stopped early can lack fields, so it is not submitted.
			if (prepared.unfinished && event.formName) return;
			return onAction({ ...event, formState: fields.filter(event.formState) });
		});
	return (
		<ActionHandlerContext value={onAction}>
			<FieldTrackerContext value={fields}>
				<OpenUILocaleContext value={locale}>
					<UnfinishedContext value={prepared.unfinished}>
						<Renderer {...props} onAction={submit} response={prepared.program} library={library} />
					</UnfinishedContext>
				</OpenUILocaleContext>
			</FieldTrackerContext>
		</ActionHandlerContext>
	);
}
