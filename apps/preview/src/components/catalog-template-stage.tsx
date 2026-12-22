import { useRef } from "react";
import type { Locale } from "../state";
import type { TemplateName } from "../template-catalog";
import { useCardPlay } from "./catalog-play";
import { TemplateMiniature } from "./template-miniature";

/** The miniature of a template card. It plays once when its card is active. */
export function CatalogTemplateStage({
	id,
	locale,
	className,
}: {
	id: TemplateName;
	locale: Locale;
	className: string;
}) {
	const stage = useRef<HTMLDivElement>(null);
	const playing = useCardPlay(stage);
	return (
		<div className={className} data-play={playing || undefined} inert aria-hidden="true" ref={stage}>
			<TemplateMiniature id={id} locale={locale} playing={playing} />
		</div>
	);
}
