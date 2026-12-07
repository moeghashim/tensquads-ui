import { createRootRoute, HeadContent, Outlet, Scripts, useRouterState } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import "../layers.css";
import "@tensquads/ui/fonts.css";
import "@tensquads/ui/tokens.css";
import "@tensquads/ui/styles.css";
import { SiteShell } from "../components/site-shell";
import { useMarkdownHref } from "../components/use-markdown-href";
import { getPreviewAttributes } from "../state";
import "../styles.css";
import "../styles/node-preview.css";
import "../styles/design-system.css";
import "../styles/site-layout.css";
import "../styles/stream-demo.css";
import "../styles/chat-demo.css";
import "../styles/nodes-builder.css";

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
	const frame = useRouterState({
		select: (state) =>
			/^\/(?:templates|components)\/[^/]+$/.test(state.location.pathname) &&
			(state.location.search as Record<string, unknown>).frame === true,
	});
	useEffect(() => {
		document.documentElement.dataset.hydrated = "true";
	}, []);
	return frame ? <Outlet /> : <SiteShell />;
}

function Document({ children }: { readonly children: ReactNode }) {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const attributes = getPreviewAttributes(search);
	const markdownHref = useMarkdownHref(attributes.lang);
	return (
		<html lang={attributes.lang} dir={attributes.dir} data-theme={attributes["data-theme"]}>
			<head>
				<HeadContent />
				{search.frame === true && /^\/templates\/[^/]+$/.test(pathname) && <base target="_top" />}
				{markdownHref && <link rel="alternate" type="text/markdown" href={markdownHref} />}
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}
