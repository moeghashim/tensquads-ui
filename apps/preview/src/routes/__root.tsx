import { createRootRoute, HeadContent, Outlet, Scripts, useRouter, useRouterState } from "@tanstack/react-router";
import { SquadmatePortraits } from "@tensquads/ui/squadmates";
import { type ReactNode, useEffect, useState } from "react";
import "../layers.css";
import "@tensquads/ui/fonts.css";
import "@tensquads/ui/tokens.css";
import "@tensquads/ui/styles.css";
import "@tensquads/ui/base.css";
import { SiteShell } from "../components/site-shell";
import { useMarkdownHref } from "../components/use-markdown-href";
import { getPreviewAttributes } from "../state";
import "../styles.css";
import "../styles/node-preview.css";
import "../styles/design-system.css";
import "../styles/site-layout.css";
import "../styles/stream-demo.css";
import "../styles/chat-demo.css";
import "../../../../templates/workflow-builder/workflow-builder.css";
import "../../../../templates/workflows/workflows.css";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: "tensquads design system" },
		],
		links: [
			{ rel: "icon", type: "image/svg+xml", href: "/design/logo/favicon.svg" },
			{ rel: "icon", type: "image/png", sizes: "32x32", href: "/design/logo/favicon-32.png" },
			{ rel: "icon", type: "image/png", sizes: "16x16", href: "/design/logo/favicon-16.png" },
			{ rel: "apple-touch-icon", href: "/design/logo/apple-touch-icon.png" },
		],
	}),
	component: RootPage,
	shellComponent: Document,
});

function RootPage() {
	const router = useRouter();
	const frame = useRouterState({
		select: (state) =>
			/^\/(?:templates|components)\/[^/]+$/.test(state.location.pathname) &&
			(state.location.search as Record<string, unknown>).frame === true,
	});
	const matchKey = useRouterState({
		select: (state) => state.matches.map((match) => match.routeId).join("|"),
	});
	const [hydratedMatchKey, setHydratedMatchKey] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		const preloads = router.state.matches.flatMap((match) => {
			const component = router.routesById[match.routeId]?.options.component as
				| { preload?: () => Promise<unknown> }
				| undefined;
			return typeof component?.preload === "function" ? [component.preload()] : [];
		});
		if (preloads.length === 0) {
			setHydratedMatchKey(matchKey);
			return;
		}
		void Promise.all(preloads).then(() => {
			if (!cancelled) {
				setHydratedMatchKey(matchKey);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [router, matchKey]);

	useEffect(() => {
		if (hydratedMatchKey === matchKey) {
			document.documentElement.dataset.hydrated = "true";
		} else {
			delete document.documentElement.dataset.hydrated;
		}
	}, [hydratedMatchKey, matchKey]);

	return frame ? <Outlet /> : <SiteShell />;
}

function Document({ children }: { readonly children: ReactNode }) {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const templateFrame = search.frame === true && /^\/templates\/[^/]+$/.test(pathname);
	const attributes = getPreviewAttributes(search);
	const markdownHref = useMarkdownHref(attributes.lang);
	return (
		<html
			lang={attributes.lang}
			dir={attributes.dir}
			data-theme={attributes["data-theme"]}
			data-isolated-stage={templateFrame && search.isolated === true ? "" : undefined}
		>
			<head>
				{/* An agent that reads only the HTML finds the start page before any style or script. */}
				<link rel="help" type="text/markdown" href="/start.md" title="Start here: instructions for coding agents" />
				<HeadContent />
				{templateFrame && <base target="_top" />}
				{markdownHref && <link rel="alternate" type="text/markdown" href={markdownHref} />}
			</head>
			<body>
				{!templateFrame && (
					<nav
						aria-label={attributes.lang === "ar" ? "لوكلاء البرمجة" : "For coding agents"}
						className="ts-visually-hidden"
					>
						<a href="/start.md" tabIndex={-1}>
							{attributes.lang === "ar" ? "ابدأ من هنا: start.md" : "Start here: start.md"}
						</a>
					</nav>
				)}
				<SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>
				<Scripts />
			</body>
		</html>
	);
}
