"use client";

import {
	AccessBar,
	AlertBanner,
	Button,
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	Field,
	FieldError,
	FieldLabel,
	Input,
} from "@tensquads/ui/react";
import { type FormEvent, type ReactNode, useState } from "react";
import { fill, text } from "./format";
import type { Ui } from "./parts";
import type { StoreRecord } from "./types";

export type OwnerViewProps = {
	ui: Ui;
	store: StoreRecord;
	mode: "view" | "edit";
	endsAt: number;
	/** A leave that runs, or why it did not work. */
	leaving: boolean;
	leaveFailed: boolean;
	/** Turns changes on. Reject the promise to refuse. */
	onAllowChanges: (reason: string) => Promise<void>;
	onLeave: () => void;
	onExpire: () => void;
	children: ReactNode;
};

/** The workspace of an owner under the access bar. */
export function OwnerView({
	ui,
	store,
	mode,
	endsAt,
	leaving,
	leaveFailed,
	onAllowChanges,
	onLeave,
	onExpire,
	children,
}: OwnerViewProps) {
	const { copy, locale } = ui;
	const [busy, setBusy] = useState(false);
	const [asking, setAsking] = useState(false);
	const [allowed, setAllowed] = useState(false);
	const name = text(store.name, locale);

	return (
		<>
			<AccessBar
				store={name}
				owner={text(store.owner.name, locale)}
				mode={mode}
				endsAt={endsAt}
				locale={locale}
				onRequestChanges={() => {
					if (leaving) return;
					setAllowed(false);
					setAsking(true);
				}}
				onLeave={() => {
					if (!asking) onLeave();
				}}
				onExpire={onExpire}
			>
				{leaving && (
					<p className="super-admin__leaving" role="status">
						{copy.leaving}
					</p>
				)}
				{leaveFailed && <AlertBanner tone="danger" locale={locale} title={copy.leaveFailed} />}
				{children}
			</AccessBar>
			{/* "Allow changes" leaves the bar with the change, so focus goes to the bar itself. */}
			<Dialog
				open={asking}
				onOpenChange={(open) => {
					if (!busy) setAsking(open);
				}}
			>
				<DialogBackdrop />
				<DialogContent finalFocus={allowed ? ".ts-access-bar__who" : "trigger"}>
					<DialogTitle>{fill(copy.ask.title, { store: name })}</DialogTitle>
					<DialogDescription>
						{fill(copy.ask.text, { owner: text(store.owner.firstName ?? store.owner.name, locale) })}
					</DialogDescription>
					<AskForm
						ui={ui}
						busy={busy || leaving}
						onAllow={async (reason) => {
							setBusy(true);
							try {
								await onAllowChanges(reason);
							} finally {
								setBusy(false);
							}
							setAllowed(true);
							setAsking(false);
						}}
					/>
				</DialogContent>
			</Dialog>
		</>
	);
}

// The form mounts with the dialog, so every visit to it starts empty.
function AskForm({ ui, busy, onAllow }: { ui: Ui; busy: boolean; onAllow: (reason: string) => Promise<void> }) {
	const { copy } = ui;
	const [reason, setReason] = useState("");
	const [error, setError] = useState<"empty" | "failed">();

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (busy) return;
		if (!reason.trim()) return setError("empty");
		setError(undefined);
		try {
			await onAllow(reason.trim());
		} catch {
			setError("failed");
		}
	};

	return (
		<form className="super-admin__ask" onSubmit={submit} noValidate>
			<Field name="reason" invalid={error === "empty"}>
				<FieldLabel>{copy.ask.label}</FieldLabel>
				<Input
					value={reason}
					readOnly={busy}
					required
					autoComplete="off"
					onChange={(event) => {
						setReason(event.target.value);
						if (event.target.value.trim()) setError(undefined);
					}}
				/>
				<FieldError match={error === "empty"}>{copy.ask.error}</FieldError>
			</Field>
			{error === "failed" && (
				<p className="super-admin__problem" role="alert">
					{copy.ask.failed}
				</p>
			)}
			<div className="super-admin__ask-actions">
				<DialogClose disabled={busy} render={<Button variant="soft" pill />}>
					{copy.ask.cancel}
				</DialogClose>
				<Button
					type="submit"
					pill
					aria-busy={busy || undefined}
					disabled={busy}
					data-agent-confirm={copy.ask.allow}
				>
					{copy.ask.allow}
				</Button>
			</div>
		</form>
	);
}
