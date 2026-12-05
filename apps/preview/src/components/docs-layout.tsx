import { type ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";
import { useDocsDrawer } from "./docs-drawer-context";

export type DocsLayoutProps = {
	sidebar: ReactNode;
	sidebarLabel: string;
	rail?: ReactNode;
	railLabel?: string;
	mainLabel?: string;
	className?: string;
	mainClassName?: string;
	children: ReactNode;
};

export function DocsLayout({
	sidebar,
	sidebarLabel,
	rail,
	railLabel,
	mainLabel,
	className,
	mainClassName,
	children,
}: DocsLayoutProps) {
	const drawer = useDocsDrawer();
	const registerDrawer = drawer?.registerDrawer;

	useEffect(() => {
		if (!registerDrawer) return;
		registerDrawer(sidebarLabel);
		return () => {
			registerDrawer(null);
		};
	}, [registerDrawer, sidebarLabel]);

	const variant = rail ? "article" : "index";

	return (
		<div
			className={`sl-docs sl-docs--${variant}${className ? ` ${className}` : ""}`}
			data-layout="docs"
			data-layout-variant={variant}
		>
			<aside className="sl-sidebar" aria-label={sidebarLabel}>
				{sidebar}
			</aside>
			<main
				id="main"
				className={`sl-main${mainClassName ? ` ${mainClassName}` : ""}`}
				tabIndex={-1}
				aria-label={mainLabel}
			>
				{children}
			</main>
			{rail && (
				<aside className="sl-rail" aria-label={railLabel}>
					{rail}
				</aside>
			)}
			{drawer?.portalNode && createPortal(sidebar, drawer.portalNode)}
		</div>
	);
}
