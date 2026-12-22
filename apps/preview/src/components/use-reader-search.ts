import { useSyncExternalStore } from "react";
import { type PreviewSearch, readerSearch } from "../state";

function subscribe(notify: () => void) {
	if (!window.frameElement) return () => {};
	const navigation = window.parent.navigation;
	navigation?.addEventListener("currententrychange", notify);
	document.addEventListener("click", notify, true);
	return () => {
		navigation?.removeEventListener("currententrychange", notify);
		document.removeEventListener("click", notify, true);
	};
}

export function useReaderSearch(search: PreviewSearch) {
	const parentSearch = useSyncExternalStore(
		subscribe,
		() => (window.frameElement ? window.parent.location.search : null),
		() => null,
	);
	return readerSearch(parentSearch === null ? search : Object.fromEntries(new URLSearchParams(parentSearch)));
}
