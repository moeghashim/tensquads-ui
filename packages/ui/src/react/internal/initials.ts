const LETTER_START = /^\p{L}/u;

export function initialsFor(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	const letterWords = words.filter((word) => LETTER_START.test(word));
	const source = letterWords.length > 0 ? letterWords : words;
	if (source.length === 0) return "";
	const first = Array.from(source[0] ?? "");
	const second = Array.from(source[1] ?? "");
	const initials = source.length > 1 ? `${first[0] ?? ""}${second[0] ?? ""}` : first.slice(0, 2).join("");
	return initials.toLocaleUpperCase("en");
}
