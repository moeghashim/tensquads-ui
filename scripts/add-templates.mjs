import { execFileSync } from "node:child_process";
import { join } from "node:path";

// Adds every template with the installed command. Returns the lines that the command printed, so a consumer
// proof compiles exactly what a person would paste.
export function addEveryTemplate(cwd) {
	const run = (...args) => execFileSync(join(cwd, "node_modules/.bin/tensquads-ui"), args, { cwd, encoding: "utf8" });
	const templates = JSON.parse(run("list", "--json"));
	if (templates.length === 0) throw new Error("tensquads-ui list shows no templates.");
	return templates.map(({ name }) => {
		const output = run("add", name);
		// A Next.js app gets CSS @import lines. A page file imports the same stylesheets.
		const styles = (output.match(/^@?import "[^"]+\.css";$/gm) ?? []).map((line) => line.replace(/^@/, ""));
		const pages = output.match(/^import \{[\s\S]*?^export default function Page\(\) \{[\s\S]*?^\}$/gm) ?? [];
		if (styles.length < 5 || pages.length === 0) {
			throw new Error(`tensquads-ui add ${name} did not print its style lines and page:\n${output}`);
		}
		return { name, styles, pages };
	});
}
