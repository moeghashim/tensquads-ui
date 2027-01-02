// The question from the ask bar goes to the chat in session storage, never in the URL (PLAN.md D87).
const key = "tensquads-question";

export function keepQuestion(question: string) {
	try {
		window.sessionStorage.setItem(key, question);
	} catch {
		// Storage is blocked. The chat opens without the question.
	}
}

/** The kept question, one time. */
export function takeQuestion() {
	try {
		const question = window.sessionStorage.getItem(key);
		window.sessionStorage.removeItem(key);
		return question ?? undefined;
	} catch {
		return undefined;
	}
}
