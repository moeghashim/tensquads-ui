// A page of one language that holds a block of the other, built by Vite with no settings.
// `?page=ar&inner=en` sets the two. `inner=auto` puts English text in a `dir="auto"` block.
import "@tensquads/ui/layer.css";
import "@tensquads/ui/tokens.css";
import "@tensquads/ui/styles.css";
import "@tensquads/ui/base.css";
import {
	Chat,
	ChatAssistantMessage,
	ChatLog,
	ChatReply,
	HoursGrid,
	LineChart,
	Rating,
	RatingItem,
	RunWaterfall,
	ScatterPlot,
	Slider,
	SliderControl,
	SliderIndicator,
	SliderThumb,
	SliderTrack,
} from "@tensquads/ui/react";
import { createRoot } from "react-dom/client";

const query = new URLSearchParams(location.search);
const page = query.get("page") ?? "ar";
const inner = query.get("inner") ?? "en";
const auto = inner === "auto";
const locale = auto ? "en" : inner;
document.documentElement.lang = page;
document.documentElement.dir = page === "ar" ? "rtl" : "ltr";
const blockProps = auto ? { dir: "auto" } : { dir: inner === "ar" ? "rtl" : "ltr" };

const stars = (max) =>
	`\`\`\`openui\nroot = Card("Rating", null, "1", [Rating("Read only", ${max - 1}, ${max}, true), Rating("Yours", ${max - 1}, ${max}, false)])\n\`\`\``;

function Charts() {
	return (
		<div {...blockProps} id="block" style={{ display: "grid", gap: "var(--ts-space-6)", inlineSize: "min(100%, 40rem)" }}>
			{auto && <p>Sales for the week.</p>}
			<div id="line">
				<LineChart locale={locale} label="Sales" labels={["1", "2", "3"]} series={[{ key: "a", label: "A", values: [100, 250, 300] }]} />
			</div>
			<div id="scatter">
				<ScatterPlot
					locale={locale}
					xLabel="Price"
					yLabel="Rating"
					xDomain={[30, 50]}
					yDomain={[3, 5]}
					points={[
						{ id: "low", label: "Low", x: 30, y: 3.5 },
						{ id: "mid", label: "Mid", x: 40, y: 4 },
						{ id: "high", label: "High", x: 50, y: 4.5 },
					]}
				/>
			</div>
			<div id="rating">
				<Rating aria-label="Score" defaultValue={3.5} readOnly>
					<RatingItem />
				</Rating>
			</div>
			<div id="hours">
				<HoursGrid
					locale={locale}
					caption="Opening hours"
					startHour={11}
					endHour={16}
					rows={[{ id: "a", label: "Place", spans: [{ start: 12, end: 14 }] }]}
				/>
			</div>
			<div id="run">
				<RunWaterfall
					locale={locale}
					title="Run"
					state="working"
					scale={20}
					now={15}
					steps={[
						{ id: "one", agent: "petra", title: "Plan", start: 0, duration: 5, status: "done" },
						{ id: "two", agent: "kyoto", title: "Draft", start: 10, duration: 5, status: "running" },
					]}
				/>
			</div>
			<div id="slider">
				<Slider defaultValue={200} min={0} max={1000}>
					<SliderControl>
						<SliderTrack>
							<SliderIndicator />
							<SliderThumb aria-label="Limit" />
						</SliderTrack>
					</SliderControl>
				</Slider>
				<Slider defaultValue={200} min={0} max={1000} thumbAlignment="edge">
					<SliderControl>
						<SliderTrack>
							<SliderIndicator />
							<SliderThumb aria-label="Edge limit" />
						</SliderTrack>
					</SliderControl>
				</Slider>
			</div>
		</div>
	);
}

function Stars() {
	return (
		<div {...blockProps} id="stars">
			<Chat aria-label="Chat">
				<ChatLog>
					<ChatAssistantMessage author="Petra">
						<ChatReply locale={locale} reply={stars(Number(query.get("max") ?? 10))} />
					</ChatAssistantMessage>
				</ChatLog>
			</Chat>
		</div>
	);
}

createRoot(document.getElementById("root")).render(
	<main style={{ padding: "var(--ts-space-4)" }}>{query.has("stars") ? <Stars /> : <Charts />}</main>,
);
