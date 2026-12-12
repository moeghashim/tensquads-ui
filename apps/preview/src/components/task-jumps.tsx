import { Link, useNavigate } from "@tanstack/react-router";
import { catalogGroups } from "../catalog-groups";
import type { Locale } from "../state";
import { taskIndex, taskParams } from "../task-index";
import { templates } from "../template-catalog";
import { useCloseDocsDrawer } from "./docs-drawer-context";

export function TaskJumps({
	area,
	locale,
	search,
}: {
	area: "components" | "templates";
	locale: Locale;
	search: Record<string, unknown>;
}) {
	const navigate = useNavigate();
	const close = useCloseDocsDrawer();
	const title = locale === "ar" ? "الانتقال إلى مهمة" : "Jump to a task";
	const tasks = taskIndex.filter((task) =>
		area === "components" ? task.kind === "component" && task.example : task.kind === "stage",
	);
	return (
		<nav className="task-jumps" aria-label={title}>
			<strong>{title}</strong>
			<ul className="sl-sidebar__flat-list">
				{tasks.map((task) => {
					if (task.kind !== "component" && task.kind !== "stage") return null;
					const group =
						task.kind === "component"
							? Object.entries(catalogGroups).find(([, names]) => names.some((name) => name === task.name))?.[0]
							: templates[task.name].group;
					const destination = { to: task.route as never, search: { ...search, ...taskParams(task) } as never };
					const label = task.phrases[locale][0];
					return (
						<li key={label}>
							<Link
								{...destination}
								onClick={async (event) => {
									if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
										return;
									event.preventDefault();
									close();
									// Preserve the destination in this index history entry, including on reload.
									await navigate({
										to: area === "components" ? "/components" : "/templates",
										search: { ...search, group, item: task.name } as never,
										replace: true,
										resetScroll: false,
									});
									await navigate(destination);
								}}
							>
								{locale === "en" ? label.charAt(0).toUpperCase() + label.slice(1) : label}
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
