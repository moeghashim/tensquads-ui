function parseStringArrayEnv(
	envName: string,
	itemDescription: string,
	raw: string | undefined,
): ReadonlySet<string> | null {
	if (!raw?.trim()) return null;
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch (error) {
		throw new Error(
			`${envName} must be a valid JSON array of ${itemDescription}: ${error instanceof Error ? error.message : String(error)}`,
		);
	}
	if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
		throw new Error(`${envName} must be a JSON array of ${itemDescription}.`);
	}
	return new Set(parsed);
}

export function parseSmokeRoutesEnv(raw: string | undefined): ReadonlySet<string> | null {
	return parseStringArrayEnv("SMOKE_ROUTES", "route strings", raw);
}

export function filterSmokeSlice<T extends { readonly route: string }>(
	routes: readonly T[],
	slice: number,
	sliceCount: number,
	rawEnv?: string,
): readonly T[] {
	if (!Number.isInteger(sliceCount) || sliceCount < 1) {
		throw new RangeError(`Invalid sliceCount: ${sliceCount}. Expected a positive integer.`);
	}
	if (!Number.isInteger(slice) || slice < 0 || slice >= sliceCount) {
		throw new RangeError(`Invalid slice index: ${slice}. Expected 0 <= slice < ${sliceCount}.`);
	}
	const selected = parseSmokeRoutesEnv(rawEnv);
	if (selected !== null) {
		if (slice !== 0) return [];
		return routes.filter((entry) => selected.has(entry.route));
	}
	return routes.filter((_, index) => index % sliceCount === slice);
}

export function parseOpenUIComponentsEnv(raw: string | undefined): ReadonlySet<string> | null {
	return parseStringArrayEnv("OPENUI_COMPONENTS", "component names", raw);
}

export function filterOpenUIComponents<T extends { readonly name: string }>(
	components: readonly T[],
	rawEnv?: string,
): readonly T[] {
	const selected = parseOpenUIComponentsEnv(rawEnv);
	if (selected === null) return components;
	return components.filter((component) => selected.has(component.name));
}
