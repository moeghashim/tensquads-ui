"use client";

import { useEffect, useRef, useState } from "react";

export function useRevealOnce<T extends Element>() {
	const ref = useRef<T>(null);
	const [state, setState] = useState<"idle" | "waiting" | "visible">("idle");

	useEffect(() => {
		const element = ref.current;
		if (!element || typeof IntersectionObserver !== "function") return;
		setState("waiting");
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry?.isIntersecting) return;
			setState("visible");
			observer.disconnect();
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return { ref, pending: state === "waiting", visible: state === "visible" };
}
