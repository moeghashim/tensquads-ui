import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	Autocomplete,
	AutocompleteClear,
	AutocompleteContent,
	AutocompleteEmpty,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteLabel,
	AutocompleteList,
	Checkbox,
	CheckboxGroup,
	CheckboxIndicator,
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxItemIndicator,
	ComboboxLabel,
	ComboboxList,
	ComboboxTrigger,
	Field,
	FieldError,
	FieldLabel,
	Radio,
	RadioGroup,
	RadioIndicator,
	Rating,
	RatingItem,
	Select,
	SelectContent,
	SelectItem,
	SelectItemIcon,
	SelectItemIndicator,
	SelectLabel,
	SelectList,
	SelectTrigger,
	SelectValue,
	Slider,
	SliderControl,
	SliderIndicator,
	SliderThumb,
	SliderTrack,
	SliderValue,
} from "@tensquads/ui/react";
import type { ListAnnouncement } from "@ui-sdk/react/combobox";
import type { Locale } from "../state";

function arabicListAnnouncement(change: ListAnnouncement) {
	if (change.type === "removed") return `تمت إزالة ${change.label}`;
	if (change.loading) return "جارٍ التحميل.";
	return change.count === 0
		? "لا توجد نتائج."
		: `عدد النتائج: ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(change.count)}`;
}

function ForwardIcon() {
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
			<path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
		</svg>
	);
}

function ChevronIcon() {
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
			<path d="M4.5 6.5L8 10l3.5-3.5" />
		</svg>
	);
}

function CloseIcon() {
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
			<path d="M4 4l8 8M12 4l-8 8" />
		</svg>
	);
}

function SearchIcon() {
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
			<circle cx="7" cy="7" r="4" />
			<path d="M10 10l3.5 3.5" />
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

export function CheckboxPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات مربع الاختيار" : "Checkbox states"}>
				<label className="ts-checkbox-field" htmlFor="preview-checkbox-sms">
					<Checkbox id="preview-checkbox-sms">
						<CheckboxIndicator />
					</Checkbox>
					<span>{ar ? "إشعار العميل برسالة نصية" : "Notify customer by SMS"}</span>
				</label>
				<label className="ts-checkbox-field" htmlFor="preview-checkbox-pisa">
					<Checkbox id="preview-checkbox-pisa" defaultChecked>
						<CheckboxIndicator />
					</Checkbox>
					<span>{ar ? "إسناد تلقائي إلى بيزا" : "Auto-assign to Pisa"}</span>
				</label>
				<label className="ts-checkbox-field" htmlFor="preview-checkbox-orders">
					<Checkbox id="preview-checkbox-orders" defaultChecked="indeterminate">
						<CheckboxIndicator />
					</Checkbox>
					<span>{ar ? "حالات الطلبات (٢ من ٤)" : "Order statuses (2 of 4)"}</span>
				</label>
				<label className="ts-checkbox-field" htmlFor="preview-checkbox-audit">
					<Checkbox id="preview-checkbox-audit" defaultChecked disabled>
						<CheckboxIndicator />
					</Checkbox>
					<span>{ar ? "سجل التدقيق مطلوب" : "Audit log required"}</span>
				</label>
				<Field invalid>
					<FieldLabel>{ar ? "سياسة الاسترداد" : "Refund policy"}</FieldLabel>
					<CheckboxGroup aria-label={ar ? "سياسة الاسترداد" : "Refund policy"}>
						<label className="ts-checkbox-field" htmlFor="preview-checkbox-refund">
							<Checkbox id="preview-checkbox-refund" value="refund" aria-invalid="true">
								<CheckboxIndicator />
							</Checkbox>
							<span>{ar ? "الموافقة على سياسة الاسترداد" : "Accept refund policy"}</span>
						</label>
					</CheckboxGroup>
					<FieldError>
						{ar ? "أكّد سياسة الاسترداد قبل المتابعة." : "Confirm the refund policy before continuing."}
					</FieldError>
				</Field>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function RadioPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const options = ar
		? [
				{ value: "courier", label: "توصيل الرياض في اليوم نفسه" },
				{ value: "carrier", label: "شحن وطني قياسي" },
				{ value: "pickup", label: "استلام من المتجر" },
				{ value: "express", label: "شحن دولي سريع (غير متاح)", disabled: true },
			]
		: [
				{ value: "courier", label: "Same-day Riyadh courier" },
				{ value: "carrier", label: "Standard national carrier" },
				{ value: "pickup", label: "Store pickup" },
				{ value: "express", label: "International express (unavailable)", disabled: true },
			];
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات زر الاختيار" : "Radio states"}>
				<RadioGroup aria-label={ar ? "قناة التنفيذ" : "Fulfillment channel"} defaultValue="courier">
					{options.map((option) => (
						<label className="ts-radio-option" key={option.value} htmlFor={`preview-radio-${option.value}`}>
							<Radio id={`preview-radio-${option.value}`} value={option.value} disabled={option.disabled}>
								<RadioIndicator />
							</Radio>
							<span>{option.label}</span>
						</label>
					))}
				</RadioGroup>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function SelectPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const items = ar
		? [
				{ value: "petra", label: "بترا · قائدة الفريق" },
				{ value: "pisa", label: "بيزا · الطلبات" },
				{ value: "kyoto", label: "كيوتو · الدعم" },
				{ value: "zurich", label: "زيورخ · المالية" },
				{ value: "giza", label: "الجيزة · المخزون", disabled: true },
			]
		: [
				{ value: "petra", label: "Petra · Squad lead" },
				{ value: "pisa", label: "Pisa · Orders" },
				{ value: "kyoto", label: "Kyoto · Support" },
				{ value: "zurich", label: "Zurich · Finance" },
				{ value: "giza", label: "Giza · Inventory", disabled: true },
			];
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات القائمة المنسدلة" : "Select states"}>
				<div className="ts-select-field">
					<Select items={items} defaultValue="pisa" placeholder={ar ? "اختر عضو فريق" : "Choose squadmate"}>
						<SelectLabel>{ar ? "عضو الفريق المكلّف" : "Assigned squadmate"}</SelectLabel>
						<SelectTrigger>
							<SelectValue />
							<ChevronIcon />
						</SelectTrigger>
						<SelectContent>
							<SelectList>
								{items.map((item) => (
									<SelectItem key={item.value} value={item.value} disabled={item.disabled}>
										<SelectItemIcon mirror>
											<ForwardIcon />
										</SelectItemIcon>
										{item.label}
										<SelectItemIndicator />
									</SelectItem>
								))}
							</SelectList>
						</SelectContent>
					</Select>
				</div>
				<div className="ts-select-field">
					<Select items={items} defaultValue="pisa" disabled>
						<SelectLabel>{ar ? "عضو مقفل" : "Locked squadmate"}</SelectLabel>
						<SelectTrigger>
							<SelectValue />
							<ChevronIcon />
						</SelectTrigger>
						<SelectContent>
							<SelectList>
								{items.map((item) => (
									<SelectItem key={item.value} value={item.value}>
										{item.label}
										<SelectItemIndicator />
									</SelectItem>
								))}
							</SelectList>
						</SelectContent>
					</Select>
				</div>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function ComboboxPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const cities = ar
		? [
				{ value: "riyadh", label: "الرياض" },
				{ value: "riyadh-north", label: "مركز شمال الرياض" },
				{ value: "jeddah", label: "جدة" },
				{ value: "dammam", label: "الدمام" },
			]
		: [
				{ value: "riyadh", label: "Riyadh" },
				{ value: "riyadh-north", label: "Riyadh North Hub" },
				{ value: "jeddah", label: "Jeddah" },
				{ value: "dammam", label: "Dammam" },
			];
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات قائمة البحث والاختيار" : "Combobox states"}>
				<div className="ts-combobox-field">
					<Combobox announcement={ar ? arabicListAnnouncement : undefined} defaultValue="riyadh">
						<ComboboxLabel>{ar ? "مدينة الشحن" : "Destination city"}</ComboboxLabel>
						<div className="ts-combobox-control">
							<SearchIcon />
							<ComboboxInput placeholder={ar ? "ابحث عن مدينة" : "Search cities"} />
							<ComboboxTrigger aria-label={ar ? "عرض المدن" : "Show cities"}>
								<ChevronIcon />
							</ComboboxTrigger>
						</div>
						<ComboboxContent>
							<ComboboxEmpty>{ar ? "لا توجد مدن مطابقة." : "No cities match."}</ComboboxEmpty>
							<ComboboxList>
								{cities.map((city) => (
									<ComboboxItem key={city.value} value={city.value} label={city.label}>
										{city.label}
										<ComboboxItemIndicator />
									</ComboboxItem>
								))}
							</ComboboxList>
						</ComboboxContent>
					</Combobox>
				</div>
				<div className="ts-combobox-field">
					<Combobox announcement={ar ? arabicListAnnouncement : undefined} defaultValue="riyadh" disabled>
						<ComboboxLabel>{ar ? "مدينة مقفلة" : "Locked city"}</ComboboxLabel>
						<div className="ts-combobox-control">
							<SearchIcon />
							<ComboboxInput />
							<ComboboxTrigger aria-label={ar ? "عرض المدن" : "Show cities"}>
								<ChevronIcon />
							</ComboboxTrigger>
						</div>
					</Combobox>
				</div>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function AutocompletePreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const products = ar
		? ["غطاء كتان رملي", "غطاء وسادة كتان شوفاني", "مفرش طاولة كتان حجري"]
		: ["Linen throw, sand", "Linen cushion cover, oat", "Linen table runner, stone"];
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات الإكمال التلقائي" : "Autocomplete states"}>
				<div className="ts-autocomplete-field">
					<Autocomplete announcement={ar ? arabicListAnnouncement : undefined} defaultValue={products[0]}>
						<AutocompleteLabel>{ar ? "رمز المنتج أو اسمه" : "Product SKU or title"}</AutocompleteLabel>
						<div className="ts-autocomplete-control">
							<AutocompleteInput placeholder={ar ? "ابحث برمز المنتج أو اسمه" : "Search SKU or product name"} />
							<AutocompleteClear aria-label={ar ? "مسح" : "Clear"}>
								<CloseIcon />
							</AutocompleteClear>
						</div>
						<AutocompleteContent>
							<AutocompleteEmpty>{ar ? "لا توجد نتائج مطابقة." : "No matching products."}</AutocompleteEmpty>
							<AutocompleteList>
								{products.map((product) => (
									<AutocompleteItem key={product} value={product}>
										{product}
									</AutocompleteItem>
								))}
							</AutocompleteList>
						</AutocompleteContent>
					</Autocomplete>
				</div>
				<div className="ts-autocomplete-field">
					<Autocomplete announcement={ar ? arabicListAnnouncement : undefined} defaultValue={products[0]} disabled>
						<AutocompleteLabel>{ar ? "منتج مقفل" : "Locked product"}</AutocompleteLabel>
						<AutocompleteInput />
					</Autocomplete>
				</div>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function SliderPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const formatLocale = ar ? "ar-EG-u-nu-arab" : "en-US";
	const currency = { style: "currency" as const, currency: "SAR", maximumFractionDigits: 0 };
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات شريط التمرير" : "Slider states"}>
				<Slider defaultValue={500} min={0} max={1000} step={50} locale={formatLocale} format={currency}>
					<div className="ts-slider-head">
						<span className="ts-field__label">{ar ? "حد الموافقة التلقائية" : "Auto-approve threshold"}</span>
						<SliderValue />
					</div>
					<SliderControl>
						<SliderTrack>
							<SliderIndicator />
							<SliderThumb aria-label={ar ? "حد الموافقة التلقائية" : "Auto-approve threshold"} />
						</SliderTrack>
					</SliderControl>
				</Slider>
				<Slider defaultValue={[150, 850]} min={0} max={1000} step={50} locale={formatLocale} format={currency}>
					<div className="ts-slider-head">
						<span className="ts-field__label">{ar ? "نطاق إجمالي الطلب" : "Order total range"}</span>
						<SliderValue />
					</div>
					<SliderControl>
						<SliderTrack>
							<SliderIndicator />
							<SliderThumb index={0} aria-label={ar ? "الحد الأدنى للطلب" : "Minimum order total"} />
							<SliderThumb index={1} aria-label={ar ? "الحد الأقصى للطلب" : "Maximum order total"} />
						</SliderTrack>
					</SliderControl>
				</Slider>
				<Slider defaultValue={750} min={0} max={1000} step={50} locale={formatLocale} format={currency} disabled>
					<div className="ts-slider-head">
						<span className="ts-field__label">{ar ? "سقف يومي مقفل" : "Locked daily cap"}</span>
						<SliderValue />
					</div>
					<SliderControl>
						<SliderTrack>
							<SliderIndicator />
							<SliderThumb aria-label={ar ? "سقف يومي مقفل" : "Locked daily cap"} />
						</SliderTrack>
					</SliderControl>
				</Slider>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}

export function RatingPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const fmt = new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US");
	const getValueLabel = (value: number, max: number) =>
		ar ? `${fmt.format(value)} من ${fmt.format(max)}` : `${fmt.format(value)} of ${fmt.format(max)}`;
	return (
		<div className="gallery component-preview">
			<section className="component-list" aria-label={ar ? "حالات التقييم" : "Rating states"}>
				<div className="ts-rating-field">
					<span className="ts-field__label">{ar ? "تجربة التوصيل" : "Delivery experience"}</span>
					<Rating
						aria-label={ar ? "تجربة التوصيل" : "Delivery experience"}
						defaultValue={4}
						getValueLabel={getValueLabel}
					>
						<RatingItem />
					</Rating>
				</div>
				<div className="ts-rating-field">
					<span className="ts-field__label">{ar ? "متوسط العملاء" : "Customer average"}</span>
					<Rating value={4.5} readOnly getValueLabel={getValueLabel}>
						<RatingItem />
					</Rating>
				</div>
				<div className="ts-rating-field">
					<span className="ts-field__label">{ar ? "تقييم مقفل" : "Locked review"}</span>
					<Rating
						aria-label={ar ? "تقييم مقفل" : "Locked review"}
						defaultValue={3}
						disabled
						getValueLabel={getValueLabel}
					>
						<RatingItem />
					</Rating>
				</div>
			</section>
			<FixtureSection locale={locale} stream={stream} />
		</div>
	);
}
