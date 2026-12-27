import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ChatReply } from "../../../packages/ui/src/react/index.js";
import "../../../packages/ui/src/styles/layer.css";
import "../../../packages/ui/src/fonts.css";
import "../../../packages/ui/src/tokens/tokens.css";
import "../../../packages/ui/src/styles/styles.css";
import "../../../packages/ui/src/styles/base.css";

// The real replies of v0.30: two prompts, two models, each in English or Arabic.
const replies = import.meta.glob<string>("../../../packages/ui/src/react/ChatReply/replies/*/*/*.txt", {
	query: "?raw",
	import: "default",
	eager: true,
});

// One reply with the parts whose text must not be cut, and the controls that must match.
const layout = `\`\`\`openui
root = Card("Layout", null, null, [tiles, form])
tiles = Card("Week", null, null, [s1, s2], null, false, "default", "stat-grid")
s1 = StatTile("Sales", "SAR 40,310", null, "Previous 7 days: SAR 36,900", "+9.2%")
s2 = StatTile("Orders", "612", null, "Week before: SAR 36,900 in total")
form = Form("delivery", [f, sel, at, fee, phone], "Save", {type: "Save"})
f = Field("Area", "area", "", "Olaya")
sel = Select("Driver", ["Own", "App"], "Own")
at = TimeInput("Stops at", "23:00")
fee = CurrencyInput("Fee", "SAR", 10)
phone = PhoneInput("Mobile", "551234567")
\`\`\``;

function Layout() {
	const locale = new URLSearchParams(location.search).get("locale") === "ar" ? "ar" : "en";
	return (
		<main lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} style={{ padding: "var(--ts-space-4)" }}>
			<ChatReply locale={locale} reply={layout} onAction={() => {}} />
		</main>
	);
}

function Replies() {
	return (
		<main style={{ padding: "var(--ts-space-4)" }}>
			<h1>Evidence replies</h1>
			{Object.entries(replies).map(([path, text]) => {
				const [prompt, model, file] = path.split("/").slice(-3);
				const name = `${prompt} ${model} ${file.replace(".txt", "")}`;
				const locale = name.endsWith("-ar") ? "ar" : "en";
				return (
					<article key={path} aria-label={name} lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
						<ChatReply locale={locale} reply={text} onAction={() => {}} />
					</article>
				);
			})}
		</main>
	);
}

const root = createRoot(document.getElementById("root")!);
const query = new URLSearchParams(location.search);
if (query.has("stream")) {
	const sales = replies["../../../packages/ui/src/react/ChatReply/replies/before/haiku/sales-en.txt"]!;
	// Commit every prefix so React cannot batch the stream into a single finished chart.
	for (let end = 1; end <= sales.length; end++) {
		flushSync(() =>
			root.render(
				<main>
					<ChatReply reply={sales.slice(0, end)} isStreaming={end < sales.length} />
				</main>,
			),
		);
	}
} else {
	root.render(query.has("layout") ? <Layout /> : <Replies />);
}
