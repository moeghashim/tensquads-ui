import { AreaMap, Distribution, StatTile, WorkflowCard } from "@tensquads/ui/react";
import { Squadmate } from "@tensquads/ui/squadmates";
import { Dashboard } from "./dashboard/Dashboard";
import { OnboardingDemo } from "./onboarding/OnboardingDemo";

export default function HomePage() {
	return (
		<main>
			<Squadmate agent="petra" state="planning" locale="ar" size={64} />
			<Dashboard locale="ar" />
			<AreaMap
				spot={{ lat: 24.6986, lng: 46.6843, label: "موقعك" }}
				places={[{ id: "griddle", number: 1, name: "غريدل آند كو", lat: 24.6994, lng: 46.6803 }]}
				radiusKm={2}
				locale="ar"
			/>
			<OnboardingDemo locale="ar" initialStage="menu" />
			<Distribution parts={[{ label: "طلبات مكتملة", value: 2 }]} locale="ar" />
			<StatTile label="إحصاء من الخادم" value="٢" series={[1, 2]} />
			<WorkflowCard
				name="سير عمل من الخادم"
				status="draft"
				meta="عرض تجريبي"
				href="/workflows/example"
				stats={[
					{ label: "التشغيلات", value: "٢" },
					{ label: "النجاح", value: "١٠٠٪" },
					{ label: "آخر تشغيل", value: "اليوم" },
				]}
				graph={{ nodes: [], edges: [] }}
				locale="ar"
			/>
		</main>
	);
}
