export function multiline(program: string) {
	return program.replace(/"(?:\\.|[^"\\])*("|$)|\/\/[^\n]*|[({\[,]|[}\])](?=[,}\])])/g, (token) =>
		token.startsWith('"') || token.startsWith("//") ? token : token + "\n\t",
	);
}
