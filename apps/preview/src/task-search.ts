import { type ComponentName, catalogGroups } from "./catalog-groups";
import { openUIComponents } from "./catalog";
import { siteCopy } from "./copy";
import type { Locale } from "./state";
import { type GalleryTask, taskIndex } from "./task-index";
import { templates } from "./template-catalog";

export function normalize(value: string) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim().replace(/\s+/g, " ");
}

export function taskLabel(task: GalleryTask, locale: Locale) {
	switch (task.kind) {
		case "stage":
			return task.phrases[locale][0];
		case "template":
			return templates[task.name][locale].title;
		default:
			return task.name;
	}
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

export function taskKeywords(task: GalleryTask) {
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
	const names = [label];
	if (task) names.push(taskLabel(task, "en"), taskLabel(task, "ar"));
	if (names.some((name) => normalize(name) === term)) return 6;
	if (names.some((name) => normalize(name).startsWith(term))) return 5;
	if (names.some((name) => normalize(name).includes(term))) return 4;
	if (task) {
		const phrases = [...task.phrases.en, ...task.phrases.ar].map(normalize);
		if (phrases.includes(term)) return 3;
		if (phrases.some((p) => p.includes(term))) return 2;
		if (taskDescriptions(task).some((text) => normalize(text).includes(term))) return 1;
	}
	return keywords.some((text) => normalize(text).includes(term)) ? 1 : 0;
}

const componentTasks = new Map(taskIndex.filter((t) => t.kind === "component").map((t) => [t.name, t]));
export function rankedComponents(query: string, include: (name: ComponentName) => boolean = () => true) {
	const groups = Object.entries(catalogGroups).map(([id, items]) => {
		const results = items
			.filter(include)
			.map((name) => ({ name, rank: score(query, name, componentTasks.get(name)) }))
			.filter((item) => item.rank)
			.sort((a, b) => b.rank - a.rank);
		return {
			id: id as keyof typeof catalogGroups,
			names: results.map((item) => item.name),
			best: results[0]?.rank ?? 0,
		};
	});
	return query.trim() ? groups.sort((a, b) => b.best - a.best) : groups;
}

// Compare character pairs so a misspelling still points to a useful catalog group.
export function closestGroups(query: string) {
	const term = normalize(query);
	const pairs = Array.from(term.slice(1), (_, i) => term.slice(i, i + 2));
	function similarity(text: string) {
		const value = normalize(text);
		return pairs.filter((pair) => value.includes(pair)).length / (term.length + value.length || 1);
	}
	return (Object.keys(catalogGroups) as (keyof typeof catalogGroups)[])
		.map((id) => {
			const texts = [
				siteCopy.en.designSystem.groups[id],
				siteCopy.ar.designSystem.groups[id],
				...catalogGroups[id].flatMap((name) => [name, ...taskKeywords(componentTasks.get(name)!)]),
			];
			return { id, rank: Math.max(...texts.map(similarity)) };
		})
		.sort((a, b) => b.rank - a.rank)
		.slice(0, 3)
		.map((group) => group.id);
}

export function resultCount(count: number, locale: Locale) {
	return locale === "ar"
		? `عدد النتائج: ${count.toLocaleString("ar-EG")}`
		: `${count} ${count === 1 ? "result" : "results"}`;
}
