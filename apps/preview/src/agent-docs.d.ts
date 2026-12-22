declare module "virtual:agent-docs" {
	export const htmlPaths: readonly string[];
	const files: Readonly<Record<string, string | undefined>>;
	export default files;
}
