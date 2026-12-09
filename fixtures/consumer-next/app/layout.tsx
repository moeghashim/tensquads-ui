import { themeInitScript } from "@tensquads/ui/react";
import { SquadmatePortraits } from "@tensquads/ui/squadmates";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
	title: "tensquads Next.js consumer proof",
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="ar" dir="rtl" data-theme="dark">
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
			</head>
			<body>
				<SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>
			</body>
		</html>
	);
}
