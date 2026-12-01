import { TensquadsRenderer } from "@tensquads/ui/openui";
import { CodeBlock, CopyButton, CopyField, InlineEdit, SplitButton } from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

const sampleCode = [
	'import { createHmac, timingSafeEqual } from "node:crypto";',
	"",
	"// Verify the X-Tensquads-Signature header on incoming order events.",
	"export function verifyWebhook(body: string, header: string, secret: string): boolean {",
	'  const expected = createHmac("sha256", secret).update(body).digest("hex");',
	"  return timingSafeEqual(Buffer.from(header), Buffer.from(expected));",
	"}",
].join("\n");

const copy = {
	en: {
		fixture: "OpenUI fixture",
		plain: "Plain code (default)",
		highlighted: "Host-highlighted",
		labeled: "Labeled",
		iconOnly: "Icon only",
		disabled: "Disabled",
		webhookUrl: "Webhook URL",
		signingSecret: "Signing secret",
		secretDesc: "Copy these values into your server environment.",
		export: "Export",
		exportMore: "More export options",
		exportItems: [
			{ value: "csv", label: "Export CSV" },
			{ value: "pdf", label: "Export PDF" },
			{ value: "json", label: "Export JSON" },
			{ value: "schedule", label: "Schedule weekly export", separatorBefore: true },
		],
		solid: "Solid",
		soft: "Soft",
		lastAction: (action: string) => `Last action: ${action}`,
		packingLabel: "Packing note",
		packingValue: "Wrap stoneware mugs individually and include gift receipt.",
		deliveryLabel: "Delivery note",
		deliveryValue: "Deliver after 17:00 to the north gate, call on arrival.",
		emptyError: "Note cannot be empty.",
		lockedLabel: "Dispatch note",
		lockedValue: "Locked after dispatch",
	},
	ar: {
		fixture: "عينة OpenUI",
		plain: "شيفرة عادية (افتراضي)",
		highlighted: "تلوين من المضيف",
		labeled: "مع تسمية",
		iconOnly: "رمز فقط",
		disabled: "معطّل",
		webhookUrl: "رابط الويبهوك",
		signingSecret: "مفتاح التوقيع",
		secretDesc: "انسخ هذه القيم إلى بيئة الخادم.",
		export: "تصدير",
		exportMore: "خيارات تصدير إضافية",
		exportItems: [
			{ value: "csv", label: "تصدير CSV" },
			{ value: "pdf", label: "تصدير PDF" },
			{ value: "json", label: "تصدير JSON" },
			{ value: "schedule", label: "جدولة تصدير أسبوعي", separatorBefore: true },
		],
		solid: "صلب",
		soft: "ناعم",
		lastAction: (action: string) => `آخر إجراء: ${action}`,
		packingLabel: "ملاحظة التغليف",
		packingValue: "تغليف كل كوب فخاري على حدة وإرفاق إيصال هدية.",
		deliveryLabel: "ملاحظة التوصيل",
		deliveryValue: "التوصيل بعد الساعة ٥ مساءً إلى البوابة الشمالية مع اتصال عند الوصول.",
		emptyError: "لا يمكن ترك الملاحظة فارغة.",
		lockedLabel: "ملاحظة الشحن",
		lockedValue: "مقفل بعد الشحن",
	},
} as const;

export function CodeBlockPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const highlightedLines = sampleCode.split("\n").map((line) => (
		<span key={line || "blank"} style={line.startsWith("//") ? { color: "var(--ts-text-secondary)" } : undefined}>
			{line || " "}
		</span>
	));

	return (
		<div className="component-list">
			<div className="component-stack">
				<p>{words.plain}</p>
				<CodeBlock code={sampleCode} filename="verify-webhook.ts" language="TypeScript" locale={locale} />
			</div>
			<div className="component-stack">
				<p>{words.highlighted}</p>
				<CodeBlock
					code={sampleCode}
					highlighted={highlightedLines}
					filename="verify-webhook.ts"
					language="TypeScript"
					tag="host-highlighted"
					locale={locale}
				/>
			</div>
			{stream && (
				<section aria-label={words.fixture} className="component-example">
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}

export function CopyButtonPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	return (
		<div className="component-list">
			<div className="component-example">
				<CopyButton value="https://api.tensquads.com/v1/webhooks/orders" locale={locale} />
				<CopyButton value="whsec_9f3c2e71a0b48d1e9a4b7c21a81d" variant="soft" locale={locale} />
				<CopyButton value="whsec_9f3c2e71a0b48d1e9a4b7c21a81d" iconOnly locale={locale} />
				<CopyButton value="whsec_9f3c2e71a0b48d1e9a4b7c21a81d" disabled locale={locale} />
			</div>
			{stream && (
				<section aria-label={words.fixture} className="component-example">
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}

export function CopyFieldPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	return (
		<div className="component-list">
			<CopyField
				label={words.webhookUrl}
				value="https://api.tensquads.com/v1/webhooks/orders"
				description={words.secretDesc}
				locale={locale}
			/>
			<CopyField label={words.signingSecret} value="whsec_9f3c2e71a0b48d1e9a4b7c21a81d" locale={locale} />
			{stream && (
				<section aria-label={words.fixture} className="component-stack">
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}

export function SplitButtonPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [lastAction, setLastAction] = useState<string | null>(null);
	return (
		<div className="component-list">
			<div className="component-example">
				<SplitButton
					label={words.export}
					menuLabel={words.exportMore}
					variant="solid"
					locale={locale}
					items={words.exportItems}
					onPrimaryClick={() => setLastAction(words.export)}
					onAction={(value) => {
						const item = words.exportItems.find((entry) => entry.value === value);
						setLastAction(item?.label ?? value);
					}}
				/>
				<SplitButton
					label={words.export}
					menuLabel={`${words.exportMore} (${words.soft})`}
					variant="soft"
					locale={locale}
					items={words.exportItems}
					onPrimaryClick={() => setLastAction(words.export)}
					onAction={(value) => {
						const item = words.exportItems.find((entry) => entry.value === value);
						setLastAction(item?.label ?? value);
					}}
				/>
				<SplitButton
					label={words.export}
					menuLabel={`${words.exportMore} (${words.disabled})`}
					variant="solid"
					disabled
					locale={locale}
					items={words.exportItems}
				/>
			</div>
			{lastAction && <p role="status">{words.lastAction(lastAction)}</p>}
			{stream && (
				<section aria-label={words.fixture} className="component-example">
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}

export function InlineEditPreview({ locale }: { locale: Locale }) {
	const words = copy[locale];
	const [packingNote, setPackingNote] = useState<string>(words.packingValue);
	const [deliveryNote, setDeliveryNote] = useState<string>(words.deliveryValue);

	return (
		<div className="component-list">
			<InlineEdit
				label={words.packingLabel}
				value={packingNote}
				onValueChange={setPackingNote}
				validate={(next) => (next.trim() ? null : words.emptyError)}
				locale={locale}
			/>
			<InlineEdit
				label={words.deliveryLabel}
				value={deliveryNote}
				defaultEditing
				onValueChange={setDeliveryNote}
				validate={(next) => (next.trim() ? null : words.emptyError)}
				locale={locale}
			/>
			<InlineEdit label={words.lockedLabel} value={words.lockedValue} disabled locale={locale} />
		</div>
	);
}
