import { TensquadsRenderer } from "@tensquads/ui/openui";
import { type GenerationJob, GenerationQueue } from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

import { reelPoster, reelSources } from "./video-player-preview";

const placeholderImage =
	"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 240'%3E%3Crect width='320' height='240' fill='%23ededed'/%3E%3Crect x='96' y='56' width='128' height='128' rx='20' fill='%23ffffff' stroke='%23cdcdcd' stroke-width='2'/%3E%3Ccircle cx='140' cy='102' r='14' fill='%23dfdfdf'/%3E%3Cpath d='M110 166l36-36 28 28 18-18 18 26H110z' fill='%23cdcdcd'/%3E%3C/svg%3E";

const initialJobs: Record<Locale, GenerationJob[]> = {
	en: [
		{
			id: "g1",
			type: "image",
			prompt: "Ceramic kettle studio angle",
			status: "done",
			src: placeholderImage,
			meta: "SKU-1042",
		},
		{
			id: "g2",
			type: "video",
			prompt: "Pour-over steam reel",
			status: "done",
			seconds: 6,
			src: reelPoster,
			videoSrc: reelSources,
			meta: "SKU-1042",
		},
		{
			id: "g3",
			type: "image",
			prompt: "Linen runner daylight flatlay",
			status: "running",
			progress: 64,
			eta: 12,
			meta: "SKU-1048",
		},
		{
			id: "g4",
			type: "audio",
			prompt: "Arabic product intro voiceover",
			status: "done",
			seconds: 14,
			meta: "SKU-1042",
		},
		{
			id: "g5",
			type: "video",
			prompt: "Espresso cup 360 turntable",
			status: "queued",
			position: 2,
			meta: "SKU-1064",
		},
		{
			id: "g6",
			type: "image",
			prompt: "Brass grinder macro detail",
			status: "failed",
			error: "Model timed out",
			meta: "SKU-1051",
		},
	],
	ar: [
		{
			id: "g1",
			type: "image",
			prompt: "إبريق خزفي لقطة استوديو",
			status: "done",
			src: placeholderImage,
			meta: "SKU-1042",
		},
		{
			id: "g2",
			type: "video",
			prompt: "مقطع قصير لصبّ القهوة",
			status: "done",
			seconds: 6,
			src: reelPoster,
			videoSrc: reelSources,
			meta: "SKU-1042",
		},
		{
			id: "g3",
			type: "image",
			prompt: "مفرش كتان إضاءة نهارية",
			status: "running",
			progress: 64,
			eta: 12,
			meta: "SKU-1048",
		},
		{
			id: "g4",
			type: "audio",
			prompt: "تعليق صوتي عربي للمنتج",
			status: "done",
			seconds: 14,
			meta: "SKU-1042",
		},
		{
			id: "g5",
			type: "video",
			prompt: "دوران أكواب الإسبريسو ٣٦٠",
			status: "queued",
			position: 2,
			meta: "SKU-1064",
		},
		{
			id: "g6",
			type: "image",
			prompt: "مطحنة نحاسية لقطة مقربة",
			status: "failed",
			error: "انتهت مهلة التوليد",
			meta: "SKU-1051",
		},
	],
};

export function GenerationQueuePreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [jobs, setJobs] = useState<GenerationJob[]>(() => initialJobs[locale]);
	const [lastAction, setLastAction] = useState<string | null>(null);

	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<GenerationQueue
					locale={locale}
					title={ar ? "طابور استوديو الكتالوج" : "Catalog studio queue"}
					jobs={jobs}
					onCancel={(job) => {
						setJobs((current) => current.filter((item) => item.id !== job.id));
						setLastAction(ar ? `تم إلغاء: ${job.prompt}` : `Canceled: ${job.prompt}`);
					}}
					onRetry={(job) => {
						setJobs((current) =>
							current.map((item) =>
								item.id === job.id
									? { ...item, status: "running", progress: 15, eta: 18, error: undefined }
									: item,
							),
						);
						setLastAction(ar ? `إعادة المحاولة: ${job.prompt}` : `Retrying: ${job.prompt}`);
					}}
				/>
				{lastAction && <p data-testid="generation-queue-action">{lastAction}</p>}
			</div>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
