# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: preview.spec.ts >> home renders hero, wall, stats, browse tabs, and stream demo
- Location: e2e/preview.spec.ts:67:1

# Error details

```
Error: E2E_ROUTES must be a JSON array of route strings.
```

# Test source

```ts
  1  | function parseStringArrayEnv(
  2  | 	envName: string,
  3  | 	itemDescription: string,
  4  | 	raw: string | undefined,
  5  | ): ReadonlySet<string> | null {
  6  | 	if (!raw?.trim()) return null;
  7  | 	let parsed: unknown;
  8  | 	try {
  9  | 		parsed = JSON.parse(raw);
  10 | 	} catch (error) {
  11 | 		throw new Error(
  12 | 			`${envName} must be a valid JSON array of ${itemDescription}: ${error instanceof Error ? error.message : String(error)}`,
  13 | 		);
  14 | 	}
  15 | 	if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
> 16 | 		throw new Error(`${envName} must be a JSON array of ${itemDescription}.`);
     |         ^ Error: E2E_ROUTES must be a JSON array of route strings.
  17 | 	}
  18 | 	return new Set(parsed);
  19 | }
  20 | 
  21 | export function parseSmokeRoutesEnv(raw: string | undefined): ReadonlySet<string> | null {
  22 | 	return parseStringArrayEnv("SMOKE_ROUTES", "route strings", raw);
  23 | }
  24 | 
  25 | export function filterSmokeSlice<T extends { readonly route: string }>(
  26 | 	routes: readonly T[],
  27 | 	slice: number,
  28 | 	sliceCount: number,
  29 | 	rawEnv?: string,
  30 | ): readonly T[] {
  31 | 	if (!Number.isInteger(sliceCount) || sliceCount < 1) {
  32 | 		throw new RangeError(`Invalid sliceCount: ${sliceCount}. Expected a positive integer.`);
  33 | 	}
  34 | 	if (!Number.isInteger(slice) || slice < 0 || slice >= sliceCount) {
  35 | 		throw new RangeError(`Invalid slice index: ${slice}. Expected 0 <= slice < ${sliceCount}.`);
  36 | 	}
  37 | 	const selected = parseSmokeRoutesEnv(rawEnv);
  38 | 	if (selected !== null) {
  39 | 		if (slice !== 0) return [];
  40 | 		return routes.filter((entry) => selected.has(entry.route));
  41 | 	}
  42 | 	return routes.filter((_, index) => index % sliceCount === slice);
  43 | }
  44 | 
  45 | export function parseOpenUIComponentsEnv(raw: string | undefined): ReadonlySet<string> | null {
  46 | 	return parseStringArrayEnv("OPENUI_COMPONENTS", "component names", raw);
  47 | }
  48 | 
  49 | export function filterOpenUIComponents<T extends { readonly name: string }>(
  50 | 	components: readonly T[],
  51 | 	rawEnv?: string,
  52 | ): readonly T[] {
  53 | 	const selected = parseOpenUIComponentsEnv(rawEnv);
  54 | 	if (selected === null) return components;
  55 | 	return components.filter((component) => selected.has(component.name));
  56 | }
  57 | 
  58 | export function parseE2ERoutesEnv(raw: string | undefined): ReadonlySet<string> | null {
  59 | 	return parseStringArrayEnv("E2E_ROUTES", "route strings", raw);
  60 | }
  61 | 
  62 | export function isRouteSelected(route: string, raw: string | undefined = process.env.E2E_ROUTES): boolean {
  63 | 	const selected = parseE2ERoutesEnv(raw);
  64 | 	if (selected === null) return true;
  65 | 	return selected.has(route);
  66 | }
  67 | 
  68 | export function isAnyRouteSelected(
  69 | 	routes: readonly string[],
  70 | 	raw: string | undefined = process.env.E2E_ROUTES,
  71 | ): boolean {
  72 | 	const selected = parseE2ERoutesEnv(raw);
  73 | 	if (selected === null) return true;
  74 | 	return routes.some((route) => selected.has(route));
  75 | }
  76 | 
  77 | export function isRoutePrefixSelected(prefix: string, raw: string | undefined = process.env.E2E_ROUTES): boolean {
  78 | 	const selected = parseE2ERoutesEnv(raw);
  79 | 	if (selected === null) return true;
  80 | 	const slashPrefix = prefix.endsWith("/") ? prefix : `${prefix}/`;
  81 | 	for (const route of selected) {
  82 | 		if (route === prefix || route.startsWith(slashPrefix)) return true;
  83 | 	}
  84 | 	return false;
  85 | }
  86 | 
  87 | export function filterRoutes<T>(
  88 | 	items: readonly T[],
  89 | 	getRoute: (item: T) => string,
  90 | 	raw: string | undefined = process.env.E2E_ROUTES,
  91 | ): readonly T[] {
  92 | 	const selected = parseE2ERoutesEnv(raw);
  93 | 	if (selected === null) return items;
  94 | 	return items.filter((item) => selected.has(getRoute(item)));
  95 | }
  96 | 
```