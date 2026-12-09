import { Squadmate } from "@tensquads/ui/squadmates";
import { Dashboard } from "./dashboard/Dashboard";

export default function HomePage() {
	return (
		<main>
			<Squadmate agent="petra" state="planning" locale="ar" size={64} />
			<Dashboard locale="ar" />
		</main>
	);
}
