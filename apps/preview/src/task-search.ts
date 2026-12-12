import { openUIComponents } from "./catalog";
import { type ComponentName, catalogGroups } from "./catalog-groups";
import { getSiteSearchPages } from "./components/site-shell-data";
import { siteCopy } from "./copy";
import type { Locale } from "./state";
import { type GalleryTask, isGuidedTask, taskIndex, taskPhrase } from "./task-index";
import { templates } from "./template-catalog";

export function normalize(value: string) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim().replace(/\s+/g, " ");
}

function taskName(task: GalleryTask, locale: Locale) {
	switch (task.kind) {
		case "page":
			return getSiteSearchPages(locale).find(({ id }) => id === task.name)!.label;
		case "stage":
		case "template":
			return templates[task.name][locale].title;
		default:
			return task.name;
	}
}

export function taskLabel(task: GalleryTask, locale: Locale) {
	const name = taskName(task, locale);
	return isGuidedTask(task) ? `${name} — ${taskPhrase(task, locale)}` : name;
}

export function description(task: GalleryTask, locale: Locale) {
	switch (task.kind) {
		case "component":
			return siteCopy[locale].designSystem.componentLeads[task.name];
		case "template":
			return templates[task.name][locale].description;
		case "stage":
			return templates[task.name][locale].title;
		case "page":
			return task.phrases[locale][0];
	}
}

function taskDescriptions(task: GalleryTask) {
	const descriptions = [description(task, "en"), description(task, "ar")];
	const registered = task.kind === "component" && openUIComponents.get(task.name);
	if (registered) descriptions.push(registered);
	return descriptions;
}

function taskKeywords(task: GalleryTask) {
	return [
		...task.phrases.en,
		...task.phrases.ar,
		taskLabel(task, "en"),
		taskLabel(task, "ar"),
		...taskDescriptions(task),
	];
}

export function score(query: string, label: string, task?: GalleryTask, keywords: readonly string[] = []) {
	const term = normalize(query);
	if (!term) return 1;
	const names = task ? [taskName(task, "en"), taskName(task, "ar")] : [label];
	if (
		task &&
		isGuidedTask(task) &&
		[taskLabel(task, "en"), taskLabel(task, "ar")].some((name) => normalize(name) === term)
	)
		return 6;
	if (names.some((name) => normalize(name) === term)) return 6;
	if (names.some((name) => normalize(name).startsWith(term))) return 5;
	if (names.some((name) => normalize(name).includes(term))) return 4;
	if (task) {
		const phrases = [...task.phrases.en, ...task.phrases.ar].map(normalize);
		if (phrases.includes(term)) return 3;
		if (phrases.some((p) => p.includes(term))) return 2;
		return taskDescriptions(task).some((text) => normalize(text).includes(term)) ? 1 : 0;
	}
	return keywords.some((text) => normalize(text).includes(term)) ? 1 : 0;
}

function componentTasks(name: ComponentName) {
	return taskIndex.filter((task) => task.kind === "component" && task.name === name);
}

export function rankedComponents(query: string, include: (name: ComponentName) => boolean = () => true) {
	return (Object.keys(catalogGroups) as (keyof typeof catalogGroups)[])
		.flatMap((id) =>
			catalogGroups[id].filter(include).map((name) => ({
				id,
				name,
				rank: Math.max(...componentTasks(name).map((task) => score(query, name, task))),
			})),
		)
		.filter(({ rank }) => rank > 0)
		.sort((a, b) => b.rank - a.rank);
}

// Compare character pairs so a misspelling still points to a useful catalog group.
export function closestGroups(query: string, include: (name: ComponentName) => boolean = () => true) {
	const term = normalize(query);
	const pairs = Array.from(term.slice(1), (_, i) => term.slice(i, i + 2));
	function similarity(text: string) {
		const value = normalize(text);
		return pairs.filter((pair) => value.includes(pair)).length / (term.length + value.length || 1);
	}
	return (Object.keys(catalogGroups) as (keyof typeof catalogGroups)[])
		.flatMap((id) => {
			const eligible = catalogGroups[id].filter(include);
			if (!eligible.length) return [];
			const texts = [
				siteCopy.en.designSystem.groups[id],
				siteCopy.ar.designSystem.groups[id],
				...eligible.flatMap((name) => componentTasks(name).flatMap(taskKeywords)),
			];
			return { id, rank: Math.max(...texts.map(similarity)) };
		})
		.sort((a, b) => b.rank - a.rank)
		.slice(0, 3)
		.map((group) => group.id);
}

export function resultCount(count: number, locale: Locale) {
	return locale === "ar"
		? `عدد النتائج: ${count.toLocaleString(siteCopy[locale].numberLocale)}`
		: `${count} ${count === 1 ? "result" : "results"}`;
}
