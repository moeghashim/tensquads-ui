import { useHydrated } from "@tanstack/react-router";
import { TensquadsRenderer } from "@tensquads/ui/openui";
import { VideoPlayer } from "@tensquads/ui/react";
import type { Locale } from "../state";

export const reelSources = [
	{ src: "/media/demo-reel.webm", type: "video/webm" },
	{ src: "/media/demo-reel.mp4", type: "video/mp4" },
] as const;
export const reelPoster = "/media/demo-reel-poster.png";

export function VideoPlayerPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	// Mount after hydration so cached media cannot fire loadedmetadata before React listens.
	if (!useHydrated()) return null;
	const ar = locale === "ar";
	const enTrack = { src: "/media/demo-reel-en.vtt", srcLang: "en", label: "English" };
	const arTrack = { src: "/media/demo-reel-ar.vtt", srcLang: "ar", label: "العربية" };
	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<VideoPlayer
					locale={locale}
					title={ar ? "عرض الكتالوج" : "Catalog reel"}
					src={reelSources}
					poster={reelPoster}
					tracks={ar ? [arTrack, enTrack] : [enTrack, arTrack]}
				/>
				<VideoPlayer
					locale={locale}
					title={ar ? "مرّر المؤشر للمعاينة" : "Hover to preview"}
					style={{ maxInlineSize: "22rem", marginBlockStart: "var(--ts-space-4)" }}
					src={reelSources}
					poster={reelPoster}
					previewOnHover
				/>
			</div>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
