// Inspect creates a React root that can claim document events before Next.js hydrates.
if (typeof document !== "undefined") {
	Reflect.set(globalThis, Symbol.for("openui.devtools.autoMount"), true);
}
