import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	Button,
	CurrencyInput,
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	PhoneInput,
	RollingNumber,
	StatusIcon,
	WORKFLOW_STATUSES,
	type WorkflowStatus,
} from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

const copy = {
	en: {
		fixture: "OpenUI fixture",
		revenue: "Today's revenue",
		orders: "Open orders",
		addSale: "Add SAR 125.50",
		reset: "Reset",
		creditLabel: "Credit limit",
		creditDesc: "Formatted in SAR with locale digits.",
		parsed: (v: number | null) => `Parsed number: ${v === null ? "empty" : v}`,
		invalid: "Invalid",
		disabled: "Disabled",
		errCurrency: "Amount must be greater than SAR 0.00.",
		phoneLabel: "Mobile number",
		phoneDesc: "Saudi Arabia (+966) default; stays left to right in Arabic.",
		phoneValid: (valid: boolean, e164: string | null) =>
			valid ? (e164 ? `Valid (${e164})` : "Empty") : "Enter a 9-digit Saudi mobile number.",
		errPhone: "Enter a 9-digit Saudi mobile number.",
		cycleStatus: "Next status",
		allStatuses: "All 8 workflow statuses",
	},
	ar: {
		fixture: "عينة OpenUI",
		revenue: "إيرادات اليوم",
		orders: "الطلبات المفتوحة",
		addSale: "إضافة ١٢٥٫٥٠ ر.س.",
		reset: "إعادة ضبط",
		creditLabel: "حد الائتمان",
		creditDesc: "منسّق بالريال السعودي وبأرقام عربية هندية.",
		parsed: (v: number | null) => `القيمة الرقمية: ${v === null ? "فارغ" : v}`,
		invalid: "غير صالح",
		disabled: "معطّل",
		errCurrency: "يجب أن يكون المبلغ أكبر من ٠٫٠٠ ر.س.",
		phoneLabel: "رقم الجوال",
		phoneDesc: "المقدمة الافتراضية +966 ويبقى الرقم من اليسار لليمين.",
		phoneValid: (valid: boolean, e164: string | null) =>
			valid ? (e164 ? `صالح (${e164})` : "فارغ") : "أدخل رقم جوال سعودي مكوّن من ٩ أرقام.",
		errPhone: "أدخل رقم جوال سعودي مكوّن من ٩ أرقام.",
		cycleStatus: "الحالة التالية",
		allStatuses: "الحالات الثماني لسير العمل",
	},
} as const;

export function RollingNumberPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [revenue, setRevenue] = useState(14820.5);
	const [orders, setOrders] = useState(128);

	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<div className="component-example">
					<strong>{words.revenue}</strong>
					<RollingNumber
						value={revenue}
						locale={locale}
						format={{ style: "currency", currency: "SAR" }}
						label={words.revenue}
					/>
				</div>
				<div className="component-example">
					<strong>{words.orders}</strong>
					<RollingNumber value={orders} locale={locale} label={words.orders} />
				</div>
				<div className="component-example">
					<Button
						size="sm"
						onClick={() => {
							setRevenue((prev) => Number((prev + 125.5).toFixed(2)));
							setOrders((prev) => prev + 1);
						}}
					>
						{words.addSale}
					</Button>
					<Button
						variant="soft"
						size="sm"
						onClick={() => {
							setRevenue(14820.5);
							setOrders(128);
						}}
					>
						{words.reset}
					</Button>
				</div>
			</div>
			<section className="component-list" aria-label={words.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function CurrencyInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [amount, setAmount] = useState<number | null>(1250.5);

	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<Field name="creditLimit">
					<FieldLabel>{words.creditLabel}</FieldLabel>
					<CurrencyInput value={amount} onValueChange={(next) => setAmount(next)} currency="SAR" locale={locale} />
					<FieldDescription>{words.creditDesc}</FieldDescription>
				</Field>
				<p role="status">{words.parsed(amount)}</p>
				<Field name="creditLimitInvalid" invalid>
					<FieldLabel>{words.invalid}</FieldLabel>
					<CurrencyInput defaultValue={0} currency="SAR" locale={locale} invalid />
					<FieldError match>{words.errCurrency}</FieldError>
				</Field>
				<Field name="creditLimitDisabled" disabled>
					<FieldLabel>{words.disabled}</FieldLabel>
					<CurrencyInput defaultValue={1250.5} currency="SAR" locale={locale} disabled />
				</Field>
			</div>
			<section className="component-list" aria-label={words.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function PhoneInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [phone, setPhone] = useState("55 412 8890");
	const [valid, setValid] = useState(true);
	const [e164, setE164] = useState<string | null>("+966554128890");

	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<Field name="mobile">
					<FieldLabel>{words.phoneLabel}</FieldLabel>
					<PhoneInput
						value={phone}
						onValueChange={(next, details) => {
							setPhone(next);
							setValid(details.valid);
							setE164(details.e164);
						}}
					/>
					<FieldDescription>{words.phoneDesc}</FieldDescription>
				</Field>
				<p role="status">{words.phoneValid(valid, e164)}</p>
				<Field name="mobileInvalid" invalid>
					<FieldLabel>{words.invalid}</FieldLabel>
					<PhoneInput defaultValue="55 412" invalid />
					<FieldError match>{words.errPhone}</FieldError>
				</Field>
				<Field name="mobileDisabled" disabled>
					<FieldLabel>{words.disabled}</FieldLabel>
					<PhoneInput defaultValue="55 412 8890" disabled />
				</Field>
			</div>
			<section className="component-list" aria-label={words.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function StatusIconPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [index, setIndex] = useState(2);
	const activeStatus: WorkflowStatus = WORKFLOW_STATUSES[index]!;

	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<div className="component-example">
					<StatusIcon status={activeStatus} locale={locale} showLabel />
					<Button
						size="sm"
						variant="soft"
						onClick={() => setIndex((prev) => (prev + 1) % WORKFLOW_STATUSES.length)}
					>
						{words.cycleStatus}
					</Button>
				</div>
				<section className="component-example" aria-label={words.allStatuses}>
					{WORKFLOW_STATUSES.map((status) => (
						<StatusIcon key={status} status={status} locale={locale} showLabel />
					))}
				</section>
			</div>
			<section className="component-list" aria-label={words.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
