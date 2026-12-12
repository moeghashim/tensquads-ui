import { execFileSync } from "node:child_process";

const head = execFileSync("git", ["rev-parse", "HEAD"], {
	cwd: new URL("../../", import.meta.url),
	encoding: "utf8",
}).trim();
export const pinnedCommand = `npm install github:moeghashim/tensquads-ui#${head}`;
