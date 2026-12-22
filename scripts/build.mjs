import { execFileSync } from "node:child_process";
import { chmod, cp, mkdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { addClientBoundaries } from "./client-boundaries.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = new URL("../packages/ui/dist/", import.meta.url);

await rm(dist, { recursive: true, force: true });
execFileSync("npx", ["tsc", "-p", "tsconfig.build.json"], { cwd: root, stdio: "inherit" });
await mkdir(new URL("tokens/", dist), { recursive: true });
await mkdir(new URL("styles/", dist), { recursive: true });
await mkdir(new URL("fonts/", dist), { recursive: true });
await mkdir(new URL("cli/", dist), { recursive: true });
await mkdir(new URL("squadmates/portraits/", dist), { recursive: true });
await cp(new URL("../packages/ui/src/tokens/tokens.css", import.meta.url), new URL("tokens/tokens.css", dist));
await cp(new URL("../packages/ui/src/styles/", import.meta.url), new URL("styles/", dist), { recursive: true });
await cp(new URL("../packages/ui/src/fonts.css", import.meta.url), new URL("fonts.css", dist));
await cp(new URL("../packages/ui/src/fonts/", import.meta.url), new URL("fonts/", dist), { recursive: true });
const cliDist = new URL("cli/tensquads-ui.mjs", dist);
await cp(new URL("../packages/ui/src/cli/tensquads-ui.mjs", import.meta.url), cliDist);
await chmod(cliDist, 0o755);
await cp(
	new URL("../packages/ui/src/cli/release-address.mjs", import.meta.url),
	new URL("cli/release-address.mjs", dist),
);
const avatarPortraits = new URL("../design/mascots/portraits/avatar/", import.meta.url);
const srcPortraits = new URL("../packages/ui/src/squadmates/portraits/", import.meta.url);
await rm(srcPortraits, { recursive: true, force: true });
await mkdir(srcPortraits, { recursive: true });
await cp(avatarPortraits, srcPortraits, { recursive: true });
await cp(avatarPortraits, new URL("squadmates/portraits/", dist), { recursive: true });
await addClientBoundaries(fileURLToPath(dist));
