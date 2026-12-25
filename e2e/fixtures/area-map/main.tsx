import { useState } from "react";
import { createRoot } from "react-dom/client";
import { AreaMap } from "../../../packages/ui/src/react/AreaMap/AreaMap.js";
import "../../../packages/ui/src/tokens/tokens.css";
import "../../../packages/ui/src/styles/area-map.css";

function Example() {
	const [plain, setPlain] = useState(false);
	const spot = plain
		? { lat: 51.5, lng: -0.12, label: "London" }
		: { lat: 24.6935, lng: 46.685, label: "Riyadh" };
	return (
		<main>
			<h1>AreaMap source change</h1>
			<button type="button" onClick={() => setPlain(true)}>
				Show London without streets
			</button>
			<AreaMap spot={spot} places={[]} radiusKm={2} source={plain ? null : undefined} />
		</main>
	);
}

createRoot(document.getElementById("root")!).render(<Example />);
