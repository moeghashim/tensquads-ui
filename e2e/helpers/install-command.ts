import { spawnSync } from "node:child_process";

const revision = spawnSync("git", ["rev-parse", "HEAD"], {
	cwd: new URL("../../", import.meta.url),
	encoding: "utf8",
});
const head = revision.status === 0 ? revision.stdout.trim() : "<commit-sha>";
export const pinnedCommand = `npm install github:moeghashim/tensquads-ui#${head}`;
