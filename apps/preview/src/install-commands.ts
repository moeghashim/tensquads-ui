declare const __BUILD_COMMIT__: string;

export function installCommand(commit: string) {
	return `npm install github:moeghashim/tensquads-ui#${commit || "<commit-sha>"}`;
}

export const revision = typeof __BUILD_COMMIT__ === "string" ? __BUILD_COMMIT__ : "";
export const installExample = installCommand(revision);
export const createExample = `npm create vite@latest my-app -- --template react-ts
cd my-app
npm install`;
