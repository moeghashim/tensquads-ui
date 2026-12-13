"use client";

import {
	createDrawerController,
	Drawer as UiDrawer,
	DrawerBackdrop as UiDrawerBackdrop,
	DrawerClose as UiDrawerClose,
	DrawerContent as UiDrawerContent,
	DrawerDescription as UiDrawerDescription,
	DrawerHandle as UiDrawerHandle,
	DrawerOutlet as UiDrawerOutlet,
	DrawerShortcut as UiDrawerShortcut,
	type DrawerSide as UiDrawerSide,
	DrawerTitle as UiDrawerTitle,
	DrawerTrigger as UiDrawerTrigger,
} from "@ui-sdk/react/drawer";
import { type ComponentProps, createContext, useContext, useEffect, useState } from "react";

import { SPRING_PRESETS } from "../internal/motion/spring.js";
import { useSurfaceDrag } from "../internal/useSurfaceDrag.js";

function classes<State>(className: string | ((state: State) => string | undefined) | undefined, own: string) {
	return typeof className === "function"
		? (state: State) => [own, className(state)].filter(Boolean).join(" ")
		: [own, className].filter(Boolean).join(" ");
}

function useIsPhone() {
	const [phone, setPhone] = useState(false);
	useEffect(() => {
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const query = window.matchMedia("(max-width: 32rem)");
		const update = () => setPhone(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);
	return phone;
}

export type DrawerSide = "inline-end" | "inline-start" | "bottom" | UiDrawerSide;

function resolveSide(
	side: DrawerSide | undefined,
	isPhone: boolean,
): Exclude<UiDrawerSide, "inline-start" | "inline-end"> {
	const requested = side ?? "inline-end";
	if (isPhone && (requested === "inline-end" || requested === "inline-start")) return "bottom";
	if (requested === "inline-end") return "end";
	if (requested === "inline-start") return "start";
	return requested;
}

export { createDrawerController };

export type DrawerProps = Omit<ComponentProps<typeof UiDrawer>, "side"> & {
	side?: DrawerSide;
};

const SheetContext = createContext<{ edge: "start" | "end" | "top" | "bottom"; dismiss: () => void } | null>(null);
const { stiffness, damping, mass } = SPRING_PRESETS.smooth;
const smooth = {
	response: 2 * Math.PI * Math.sqrt(mass / stiffness),
	dampingRatio: damping / (2 * Math.sqrt(mass * stiffness)),
};

export function Drawer({ side = "inline-end", ...props }: DrawerProps) {
	const isPhone = useIsPhone();
	const [localController] = useState(() => createDrawerController());
	const controller = props.controller ?? localController;
	const edge = resolveSide(side, isPhone);
	// The SDK owns physical edges, snap points and custom drivers.
	const sheet =
		edge === "left" ||
		edge === "right" ||
		props.snapPoints ||
		props.driver ||
		props.dismissible === false ||
		props.physics
			? null
			: { edge, dismiss: () => controller.close({ reason: "swipe" }) };
	return (
		<SheetContext.Provider value={sheet}>
			<UiDrawer
				{...props}
				side={edge}
				controller={controller}
				driver={sheet ? "pointer" : props.driver}
				physics={{ ...smooth, ...props.physics }}
			/>
		</SheetContext.Provider>
	);
}

export type DrawerTriggerProps = ComponentProps<typeof UiDrawerTrigger>;
export function DrawerTrigger({ className, ...props }: DrawerTriggerProps) {
	return <UiDrawerTrigger {...props} className={classes(className, "ts-drawer__trigger")} />;
}

export type DrawerBackdropProps = ComponentProps<typeof UiDrawerBackdrop>;
export function DrawerBackdrop({ className, ...props }: DrawerBackdropProps) {
	return <UiDrawerBackdrop {...props} className={classes(className, "ts-drawer__backdrop")} />;
}

export type DrawerContentProps<Payload = unknown> = ComponentProps<typeof UiDrawerContent<Payload>>;
export function DrawerContent<Payload = unknown>({ className, ...props }: DrawerContentProps<Payload>) {
	const sheet = useContext(SheetContext);
	const drag = useSurfaceDrag<HTMLDivElement>(props, sheet?.edge ?? "end", sheet?.dismiss);
	return (
		<UiDrawerContent
			{...props}
			{...drag}
			data-drawer-no-drag={sheet ? "" : undefined}
			data-ts-swipe={sheet ? "" : undefined}
			className={classes(className, "ts-drawer__content")}
		/>
	);
}

export type DrawerHandleProps = ComponentProps<typeof UiDrawerHandle>;
export function DrawerHandle({ className, ...props }: DrawerHandleProps) {
	return <UiDrawerHandle {...props} className={classes(className, "ts-drawer__handle")} />;
}

export type DrawerTitleProps = ComponentProps<typeof UiDrawerTitle>;
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
	return <UiDrawerTitle {...props} className={classes(className, "ts-drawer__title")} />;
}

export type DrawerDescriptionProps = ComponentProps<typeof UiDrawerDescription>;
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
	return <UiDrawerDescription {...props} className={classes(className, "ts-drawer__description")} />;
}

export type DrawerCloseProps = ComponentProps<typeof UiDrawerClose>;
export function DrawerClose({ className, ...props }: DrawerCloseProps) {
	return <UiDrawerClose {...props} className={classes(className, "ts-drawer__close")} />;
}

export type DrawerOutletProps = ComponentProps<typeof UiDrawerOutlet>;
export function DrawerOutlet({ className, ...props }: DrawerOutletProps) {
	return <UiDrawerOutlet {...props} className={classes(className, "ts-drawer__outlet")} />;
}

export type DrawerShortcutProps = ComponentProps<typeof UiDrawerShortcut>;
export function DrawerShortcut({ className, ...props }: DrawerShortcutProps) {
	return <UiDrawerShortcut {...props} className={classes(className, "ts-drawer__shortcut")} />;
}
