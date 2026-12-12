import { Link } from "@tanstack/react-router";
import { Button } from "@tensquads/ui/react";
import { useState } from "react";
import type { Direction, Locale } from "../state";
import { componentExample, componentExamples, taskPhrase } from "../task-index";
import { EditPrice, products } from "./edit-price";
import priceCode from "./edit-price.tsx?raw";
import { dispatch, FinishStep } from "./finish-step";
import finishCode from "./finish-step.tsx?raw";
import { SubmitOnce } from "./submit-once";
import submitCode from "./submit-once.tsx?raw";

const samples = {
	"edit-price": {
		Demo: EditPrice,
		code: priceCode,
		instruction: {
			en: "Change Taif Rose from SAR 640 to 620. Press Enter to save and move down.",
			ar: "تغيير سعر ورد الطائف من ٦٤٠ إلى ٦٢٠ ر.س، ثم الضغط على Enter للحفظ والانتقال للأسفل.",
		},
		stream(ar: boolean) {
			const rows = products(ar).map(({ id, ...cells }) => ({ id, cells }));
			const columns = [
				{ id: "product", header: ar ? "المنتج" : "Product", type: "text" },
				{ id: "price", header: ar ? "السعر" : "Price", type: "currency", currency: "SAR", currencyInHeader: true },
			];
			return `root = RecordTable("${ar ? "أسعار المنتجات" : "Product prices"}", ${JSON.stringify(columns)}, ${JSON.stringify(rows)}, null, "${ar ? "ar" : "en"}")`;
		},
	},
	"submit-once": {
		Demo: SubmitOnce,
		code: submitCode,
		instruction: {
			en: "Press Submit twice while the first request is pending. Check the count.",
			ar: "الضغط على «إرسال» مرتين أثناء تنفيذ الطلب، ثم التحقق من عدد مرات الإرسال.",
		},
		stream: (ar: boolean) =>
			`root = Button("${ar ? "إرسال" : "Submit"}", "solid", "md", false, false, {type: "submit", params: {}})`,
	},
	"finish-step": {
		Demo: FinishStep,
		code: finishCode,
		instruction: {
			en: "Attach the shipping label to finish Kyoto’s last step.",
			ar: "إرفاق بوليصة الشحن لإكمال خطوة كيوتو الأخيرة.",
		},
		stream(ar: boolean) {
			const { title, steps, action } = dispatch(ar);
			return `root = AgentRun("kyoto", "${title}", "working", ${JSON.stringify(steps)}, null, ${JSON.stringify(action)})`;
		},
	},
};

export function selectedExample(name: string, id: unknown) {
	const task = componentExample(name, id);
	return task && { ...samples[task.example], task };
}

export function GuidedExample({
	guide,
	locale,
	direction,
	frame,
	siteSearch,
}: {
	guide: NonNullable<ReturnType<typeof selectedExample>>;
	locale: Locale;
	direction: Direction;
	frame: boolean;
	siteSearch: Record<string, unknown>;
}) {
	const [attempt, reset] = useState(0);
	const { task, Demo, instruction } = guide;
	const next = componentExamples[(componentExamples.indexOf(task) + 1) % componentExamples.length]!;
	const ar = locale === "ar";
	return (
		<>
			<section className="guided-example" aria-label={taskPhrase(task, locale)}>
				<header>
					<h3>{taskPhrase(task, locale)}</h3>
					<Button
						variant="ghost"
						size="sm"
						onClick={(event) => {
							event.currentTarget.focus();
							reset((value) => value + 1);
						}}
					>
						{ar ? "إعادة ضبط" : "Reset"}
					</Button>
				</header>
				<p>{instruction[locale]}</p>
				<Demo key={attempt} locale={locale} />
				<footer>
					<Button
						variant="outline"
						size="sm"
						render={
							<Link
								target={frame ? "_top" : undefined}
								to="/components/$name"
								params={{ name: next.name }}
								search={() => ({ ...siteSearch, example: next.example })}
							/>
						}
					>
						{ar ? "المثال التالي" : "Next example"}
						<span aria-hidden="true">{direction === "rtl" ? "←" : "→"}</span>
					</Button>
					<span>{taskPhrase(next, locale)}</span>
				</footer>
			</section>
			<h3 className="guided-full">{ar ? "المثال الكامل" : "Full example"}</h3>
		</>
	);
}
