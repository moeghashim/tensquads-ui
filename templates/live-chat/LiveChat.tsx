"use client";

import { lazy, Suspense } from "react";
import type { LiveChatProps } from "./LiveChatPage";

export type { LiveChatProps } from "./LiveChatPage";

// Load OpenUI after React attaches its document listeners. Its development tools
// can otherwise create the first React root before Next.js hydrates the page.
const LiveChatPage = lazy(() => import("./LiveChatPage"));

export function LiveChat(props: LiveChatProps) {
	return (
		<Suspense fallback={null}>
			<LiveChatPage {...props} />
		</Suspense>
	);
}
