import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	FileInput,
	FileInputDropzone,
	FileInputItem,
	FileInputItemRemove,
	FileInputList,
	FileInputTrigger,
	formatFileSize,
	NumberInput,
	NumberInputControl,
	NumberInputDecrement,
	NumberInputGroup,
	NumberInputIncrement,
	OtpInput,
	OtpInputGroup,
	OtpInputSeparator,
	OtpInputSlot,
	PasswordInput,
	PasswordInputControl,
	PasswordInputToggle,
	Textarea,
	TimeInput,
	TokenInput,
	TokenInputEditor,
	TokenInputToken,
	TokenInputTokenRemove,
	type TokenInputValue,
} from "@tensquads/ui/react";
import { useMemo, useState } from "react";
import type { Locale } from "../state";

function UploadIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 20 20"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M10 13V4M6.5 7.5L10 4l3.5 3.5" />
			<path d="M4 13.5v1.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
		</svg>
	);
}

function FileIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M4 2.5h5l3 3v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" />
			<path d="M9 2.5v3h3" />
		</svg>
	);
}

function FixtureSection({ locale, stream }: { locale: Locale; stream: string | null }) {
	return (
		<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
			<TensquadsRenderer stream={stream} locale={locale} />
		</section>
	);
}

export function TextareaPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [note, setNote] = useState(
		ar
			? "غلّف الأكواب الفخارية كل كوب على حدة وأرفق بطاقة الاسترجاع العربية."
			: "Wrap stoneware mugs individually and include the Arabic return card.",
	);
	const fmt = useMemo(() => new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US"), [ar]);
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات مساحة النص" : "Textarea states"}>
				<Field name="preview-textarea-default">
					<FieldLabel>{ar ? "ملاحظة التغليف" : "Packing note"}</FieldLabel>
					<Textarea
						value={note}
						onValueChange={setNote}
						maxLength={160}
						placeholder={ar ? "أضف تعليمات التجهيز للجيزة" : "Add handling instructions for Giza"}
					/>
					<FieldDescription>
						{fmt.format(note.length)} / {fmt.format(160)}
					</FieldDescription>
				</Field>
				<Field name="preview-textarea-invalid" invalid>
					<FieldLabel>{ar ? "ملاحظة غير صالحة" : "Invalid note"}</FieldLabel>
					<Textarea
						defaultValue={ar ? "ملاحظة تتجاوز الحد المسموح به." : "Note exceeding the maximum allowed length."}
					/>
					<FieldError match>
						{ar ? "أبقِ ملاحظة التغليف أقل من ١٦٠ حرفًا." : "Keep packing notes under 160 characters."}
					</FieldError>
				</Field>
				<Field name="preview-textarea-disabled" disabled>
					<FieldLabel>{ar ? "ملاحظة معطّلة" : "Disabled note"}</FieldLabel>
					<Textarea
						defaultValue={ar ? "غلّف الأكواب الفخارية كل كوب على حدة." : "Wrap stoneware mugs individually."}
					/>
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function NumberInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const numLocale = ar ? "ar-EG-u-nu-arab" : "en-US";
	const dec = ar ? "إنقاص" : "Decrease";
	const inc = ar ? "زيادة" : "Increase";
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات الإدخال الرقمي" : "NumberInput states"}>
				<Field name="preview-number-default">
					<FieldLabel>{ar ? "سقف الاسترداد التلقائي اليومي (ر.س.)" : "Daily auto-refund cap (SAR)"}</FieldLabel>
					<NumberInput defaultValue={500} min={50} max={5000} step={50} locale={numLocale}>
						<NumberInputGroup>
							<NumberInputControl />
							<NumberInputDecrement aria-label={dec} />
							<NumberInputIncrement aria-label={inc} />
						</NumberInputGroup>
					</NumberInput>
				</Field>
				<Field name="preview-number-invalid" invalid>
					<FieldLabel>{ar ? "سقف غير صالح" : "Invalid cap"}</FieldLabel>
					<NumberInput defaultValue={15000} min={50} max={5000} step={50} locale={numLocale}>
						<NumberInputGroup>
							<NumberInputControl />
							<NumberInputDecrement aria-label={dec} />
							<NumberInputIncrement aria-label={inc} />
						</NumberInputGroup>
					</NumberInput>
					<FieldError match>{ar ? "أدخل قيمة بين ٥٠ و٥٬٠٠٠." : "Enter a value between 50 and 5,000."}</FieldError>
				</Field>
				<Field name="preview-number-disabled" disabled>
					<FieldLabel>{ar ? "سقف معطّل" : "Disabled cap"}</FieldLabel>
					<NumberInput defaultValue={500} min={50} max={5000} locale={numLocale}>
						<NumberInputGroup>
							<NumberInputControl />
							<NumberInputDecrement aria-label={dec} />
							<NumberInputIncrement aria-label={inc} />
						</NumberInputGroup>
					</NumberInput>
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function PasswordInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const toggleLabel = ar ? "إظهار كلمة المرور" : "Show password";
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات كلمة المرور" : "PasswordInput states"}>
				<Field name="preview-password-default">
					<FieldLabel>{ar ? "سر توقيع الويب هوك" : "Webhook signing secret"}</FieldLabel>
					<PasswordInput defaultValue="whsec_9a82f4e1c7b0">
						<PasswordInputControl />
						<PasswordInputToggle aria-label={toggleLabel} />
					</PasswordInput>
				</Field>
				<Field name="preview-password-invalid" invalid>
					<FieldLabel>{ar ? "سر قصير" : "Short secret"}</FieldLabel>
					<PasswordInput defaultValue="whsec">
						<PasswordInputControl />
						<PasswordInputToggle aria-label={toggleLabel} />
					</PasswordInput>
					<FieldError match>
						{ar ? "يجب أن يكون السر ١٦ حرفًا على الأقل." : "Secret must be at least 16 characters."}
					</FieldError>
				</Field>
				<Field name="preview-password-disabled" disabled>
					<FieldLabel>{ar ? "سر معطّل" : "Disabled secret"}</FieldLabel>
					<PasswordInput defaultValue="whsec_9a82f4e1c7b0">
						<PasswordInputControl />
						<PasswordInputToggle aria-label={toggleLabel} />
					</PasswordInput>
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function OtpInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات رمز التحقق" : "OtpInput states"}>
				<Field name="preview-otp-default">
					<FieldLabel>{ar ? "رمز التحقق" : "Verification code"}</FieldLabel>
					<OtpInput maxLength={6} defaultValue="482">
						<OtpInputGroup>
							<OtpInputSlot index={0} />
							<OtpInputSlot index={1} />
							<OtpInputSlot index={2} />
						</OtpInputGroup>
						<OtpInputSeparator />
						<OtpInputGroup>
							<OtpInputSlot index={3} />
							<OtpInputSlot index={4} />
							<OtpInputSlot index={5} />
						</OtpInputGroup>
					</OtpInput>
					<FieldDescription>
						{ar ? "أُرسل إلى مو عبر تطبيق المصادقة." : "Sent to Moe via authenticator app."}
					</FieldDescription>
				</Field>
				<Field name="preview-otp-invalid" invalid>
					<FieldLabel>{ar ? "رمز منتهي الصلاحية" : "Expired code"}</FieldLabel>
					<OtpInput maxLength={6} defaultValue="482917">
						<OtpInputGroup>
							<OtpInputSlot index={0} />
							<OtpInputSlot index={1} />
							<OtpInputSlot index={2} />
						</OtpInputGroup>
						<OtpInputSeparator />
						<OtpInputGroup>
							<OtpInputSlot index={3} />
							<OtpInputSlot index={4} />
							<OtpInputSlot index={5} />
						</OtpInputGroup>
					</OtpInput>
					<FieldError match>
						{ar ? "انتهت صلاحية الرمز. اطلب رمزًا جديدًا من ٦ أرقام." : "Code expired. Request a new 6-digit code."}
					</FieldError>
				</Field>
				<Field name="preview-otp-disabled" disabled>
					<FieldLabel>{ar ? "رمز معطّل" : "Disabled code"}</FieldLabel>
					<OtpInput maxLength={6} defaultValue="482910">
						<OtpInputGroup>
							<OtpInputSlot index={0} />
							<OtpInputSlot index={1} />
							<OtpInputSlot index={2} />
						</OtpInputGroup>
						<OtpInputSeparator />
						<OtpInputGroup>
							<OtpInputSlot index={3} />
							<OtpInputSlot index={4} />
							<OtpInputSlot index={5} />
						</OtpInputGroup>
					</OtpInput>
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function TimeInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const timeLocale = ar ? "ar-EG-u-nu-arab" : "en-US";
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات إدخال الوقت" : "TimeInput states"}>
				<Field name="preview-time-default">
					<FieldLabel>{ar ? "آخر موعد لشحن اليوم نفسه" : "Same-day dispatch cutoff"}</FieldLabel>
					<TimeInput defaultValue="17:30" hourCycle={12} locale={timeLocale} />
				</Field>
				<Field name="preview-time-invalid" invalid>
					<FieldLabel>{ar ? "موعد متأخر" : "Late cutoff"}</FieldLabel>
					<TimeInput defaultValue="23:45" max="22:00" hourCycle={24} locale={timeLocale} />
					<FieldError match>{ar ? "يجب أن يكون الموعد قبل ٢٢:٠٠." : "Cutoff must be before 22:00."}</FieldError>
				</Field>
				<Field name="preview-time-disabled" disabled>
					<FieldLabel>{ar ? "موعد معطّل" : "Disabled cutoff"}</FieldLabel>
					<TimeInput defaultValue="17:00" hourCycle={24} locale={timeLocale} />
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function TokenInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const defaultTokens = useMemo<TokenInputValue>(
		() =>
			ar
				? [
						{ type: "tag", value: "riyadh", label: "الرياض" },
						{ type: "tag", value: "jeddah", label: "جدة" },
					]
				: [
						{ type: "tag", value: "riyadh", label: "Riyadh" },
						{ type: "tag", value: "jeddah", label: "Jeddah" },
					],
		[ar],
	);
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات إدخال الوسوم" : "TokenInput states"}>
				<Field name="preview-token-default">
					<FieldLabel>{ar ? "مناطق الشحن المسموحة" : "Allowed shipping zones"}</FieldLabel>
					<TokenInput
						key={`default-${locale}`}
						defaultValue={defaultTokens}
						renderToken={(token) => (
							<TokenInputToken>
								{token.label}
								<TokenInputTokenRemove />
							</TokenInputToken>
						)}
					>
						<TokenInputEditor placeholder={ar ? "أضف منطقة" : "Add a zone"} />
					</TokenInput>
				</Field>
				<Field name="preview-token-invalid" invalid>
					<FieldLabel>{ar ? "مناطق مطلوبة" : "Required zones"}</FieldLabel>
					<TokenInput key={`invalid-${locale}`} defaultValue={[]}>
						<TokenInputEditor placeholder={ar ? "أضف منطقة" : "Add a zone"} />
					</TokenInput>
					<FieldError match>
						{ar ? "أضف منطقة شحن واحدة على الأقل." : "Add at least one shipping zone."}
					</FieldError>
				</Field>
				<Field name="preview-token-disabled" disabled>
					<FieldLabel>{ar ? "مناطق معطّلة" : "Disabled zones"}</FieldLabel>
					<TokenInput key={`disabled-${locale}`} defaultValue={defaultTokens}>
						<TokenInputEditor />
					</TokenInput>
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function FileInputPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const sampleFiles = useMemo(() => {
		if (typeof File === "undefined") return [];
		return [
			new File([new Uint8Array(18_432)], "store-mark.svg", { type: "image/svg+xml" }),
			new File([new Uint8Array(430_080)], "vat-certificate-2026.pdf", { type: "application/pdf" }),
		];
	}, []);
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات إدخال الملفات" : "FileInput states"}>
				<Field name="preview-file-default">
					<FieldLabel>{ar ? "شعار رأس الفاتورة" : "Invoice header logo"}</FieldLabel>
					<FileInput multiple accept={["image/png", "image/svg+xml", ".pdf"]} defaultValue={sampleFiles}>
						<FileInputDropzone>
							<span className="ts-file-input__icon" aria-hidden="true">
								<UploadIcon />
							</span>
							<p className="ts-file-input__title">
								{ar ? "أفلت ملف PNG أو SVG هنا، أو اختر ملفًا" : "Drop PNG or SVG here, or browse"}
							</p>
							<p className="ts-file-input__hint">
								{ar ? "الحد الأقصى ٢ م.ب · يُفضّل خلفية شفافة" : "Max 2 MB · Transparent background recommended"}
							</p>
							<FileInputTrigger>{ar ? "اختيار ملف" : "Choose file"}</FileInputTrigger>
						</FileInputDropzone>
						<FileInputList aria-label={ar ? "الملفات المرفقة" : "Attached files"}>
							<FileInputItem>
								{({ file }) => (
									<>
										<span className="ts-file-input__file-icon" aria-hidden="true">
											<FileIcon />
										</span>
										<span className="ts-file-input__file-name" dir="auto">
											{file.name}
										</span>
										<span className="ts-file-input__file-size">{formatFileSize(file.size)}</span>
										<FileInputItemRemove />
									</>
								)}
							</FileInputItem>
						</FileInputList>
					</FileInput>
				</Field>
				<Field name="preview-file-invalid" invalid>
					<FieldLabel>{ar ? "ملف غير صالح" : "Invalid file"}</FieldLabel>
					<FileInput>
						<FileInputDropzone>
							<span className="ts-file-input__icon" aria-hidden="true">
								<UploadIcon />
							</span>
							<p className="ts-file-input__title">
								{ar ? "أفلت ملف PNG أو SVG هنا، أو اختر ملفًا" : "Drop PNG or SVG here, or browse"}
							</p>
							<FileInputTrigger>{ar ? "اختيار ملف" : "Choose file"}</FileInputTrigger>
						</FileInputDropzone>
					</FileInput>
					<FieldError match>
						{ar ? "يتجاوز الملف الحد الأقصى البالغ ٢ م.ب." : "File exceeds the 2 MB limit."}
					</FieldError>
				</Field>
				<Field name="preview-file-disabled" disabled>
					<FieldLabel>{ar ? "رفع معطّل" : "Disabled upload"}</FieldLabel>
					<FileInput>
						<FileInputDropzone>
							<span className="ts-file-input__icon" aria-hidden="true">
								<UploadIcon />
							</span>
							<p className="ts-file-input__title">
								{ar ? "أفلت ملف PNG أو SVG هنا، أو اختر ملفًا" : "Drop PNG or SVG here, or browse"}
							</p>
							<FileInputTrigger>{ar ? "اختيار ملف" : "Choose file"}</FileInputTrigger>
						</FileInputDropzone>
					</FileInput>
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}
