import { Link } from "@tanstack/react-router";
import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	AlertDialog,
	AlertDialogBackdrop,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "../../../../packages/ui/src/react/AlertDialog/AlertDialog";
import { Badge } from "../../../../packages/ui/src/react/Badge/Badge";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import {
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHandle,
	DrawerTitle,
	DrawerTrigger,
} from "../../../../packages/ui/src/react/Drawer/Drawer";
import { Field, FieldLabel } from "../../../../packages/ui/src/react/Field/Field";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../../../../packages/ui/src/react/HoverCard/HoverCard";
import { Input } from "../../../../packages/ui/src/react/Input/Input";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from "../../../../packages/ui/src/react/Popover/Popover";
import { Squadmate } from "../../../../packages/ui/src/react/Squadmate/Squadmate";
import type { Locale } from "../state";

interface OverlayPreviewProps {
	locale: Locale;
	search: Record<string, unknown>;
	stream: string | undefined;
}

export function PopoverPreview({ locale, search, stream }: OverlayPreviewProps) {
	const ar = locale === "ar";
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				quickEdit: "تعديل سريع",
				trigger: "تعيين المندوب",
				disabled: "المندوب مقفل",
				title: "إعدادات التوصيل",
				description: "تُطبّق التغييرات على الطلب #1044 فقط.",
				fieldLabel: "فترة التوصيل",
				fieldValue: "اليوم، ١٤:٠٠ – ١٨:٠٠",
				cancel: "إلغاء",
				save: "حفظ",
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				quickEdit: "Quick edit",
				trigger: "Assign courier",
				disabled: "Courier locked",
				title: "Dispatch settings",
				description: "Changes apply to order #1044 only.",
				fieldLabel: "Courier window",
				fieldValue: "Today, 14:00 – 18:00",
				cancel: "Cancel",
				save: "Save",
			};
	return (
		<div className="gallery dialog-preview">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="dialog-preview__grid" aria-label={ar ? "أمثلة النافذة المنبثقة" : "Popover examples"}>
				<div className="dialog-preview__item">
					<h2>{copy.quickEdit}</h2>
					<div className="component-example">
						<Popover>
							<PopoverTrigger render={<Button variant="soft" />}>{copy.trigger}</PopoverTrigger>
							<PopoverContent>
								<PopoverTitle>{copy.title}</PopoverTitle>
								<PopoverDescription>{copy.description}</PopoverDescription>
								<Field name="courier-window">
									<FieldLabel>{copy.fieldLabel}</FieldLabel>
									<Input defaultValue={copy.fieldValue} />
								</Field>
								<div data-slot="popover-actions">
									<PopoverClose render={<Button variant="ghost" size="sm" />}>{copy.cancel}</PopoverClose>
									<PopoverClose render={<Button variant="solid" size="sm" />}>{copy.save}</PopoverClose>
								</div>
							</PopoverContent>
						</Popover>
						<Button variant="soft" disabled>
							{copy.disabled}
						</Button>
					</div>
				</div>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}

export function HoverCardPreview({ locale, search, stream }: OverlayPreviewProps) {
	const ar = locale === "ar";
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				heading: "معاينة عضو الفريق",
				name: "بيزا",
				role: "عضو فريق الطلبات",
				status: "قيد العمل",
				summary: "يتولى استقبال الطلبات وبوالص الشحن ومراجعة المرتجعات لمساحة عمل المتجر.",
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				heading: "Squadmate preview",
				name: "Pisa",
				role: "Orders squadmate",
				status: "Running",
				summary: "Handles order capture, carrier labels and return checks for the store workspace.",
			};
	return (
		<div className="gallery dialog-preview">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="dialog-preview__grid" aria-label={ar ? "أمثلة بطاقة التمرير" : "HoverCard examples"}>
				<div className="dialog-preview__item">
					<h2>{copy.heading}</h2>
					<div className="component-example">
						<HoverCard delay={150} closeDelay={100}>
							<HoverCardTrigger href="#pisa">
								<Squadmate agent="pisa" state="running" locale={locale} size={20} />
								<span>{copy.name}</span>
							</HoverCardTrigger>
							<HoverCardContent>
								<div className="component-example">
									<Squadmate agent="pisa" state="running" locale={locale} size={36} />
									<div>
										<strong>{copy.name}</strong>
										<p>{copy.role}</p>
									</div>
									<Badge tone="info">{copy.status}</Badge>
								</div>
								<p>{copy.summary}</p>
							</HoverCardContent>
						</HoverCard>
					</div>
				</div>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}

export function DrawerPreview({ locale, search, stream }: OverlayPreviewProps) {
	const ar = locale === "ar";
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				endHeading: "درج نهاية السطر (الافتراضي)",
				endTrigger: "عرض تفاصيل الطلب",
				startHeading: "درج بداية السطر",
				startTrigger: "فتح التنقل",
				bottomHeading: "لوحة سفلية",
				bottomTrigger: "إجراءات سريعة",
				title: "الطلب #1044",
				description: "مدفوع عبر بطاقة مدى المنتهية بـ ٤٤٢١.",
				body: "يتابعه بيزا للعميل يوسف ناصر. الإجمالي ٧٧٩٫٧٠ ر.س.",
				navTitle: "أقسام مساحة العمل",
				navDesc: "انتقل بين الطلبات والمخزون والإعدادات.",
				bottomTitle: "إجراءات الطلب",
				bottomDesc: "اختر الإجراء التالي لهذا الطلب.",
				handleLabel: "تغيير حجم الدرج",
				close: "إغلاق",
				contact: "مراسلة العميل",
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				endHeading: "Inline-end drawer (default)",
				endTrigger: "View order details",
				startHeading: "Inline-start drawer",
				startTrigger: "Open navigation",
				bottomHeading: "Bottom sheet",
				bottomTrigger: "Quick actions",
				title: "Order #1044",
				description: "Paid via Mada ending in 4421.",
				body: "Handled by Pisa for Yousef Nasser. Total SAR 779.70.",
				navTitle: "Workspace sections",
				navDesc: "Switch between orders, inventory, and settings.",
				bottomTitle: "Order actions",
				bottomDesc: "Choose the next step for this order.",
				handleLabel: "Resize drawer",
				close: "Close",
				contact: "Contact customer",
			};
	return (
		<div className="gallery dialog-preview">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="dialog-preview__grid" aria-label={ar ? "أمثلة الدرج الجانبي" : "Drawer examples"}>
				<div className="dialog-preview__item">
					<h2>{copy.endHeading}</h2>
					<Drawer>
						<DrawerTrigger render={<Button variant="outline" />}>{copy.endTrigger}</DrawerTrigger>
						<DrawerBackdrop />
						<DrawerContent>
							<DrawerTitle>{copy.title}</DrawerTitle>
							<DrawerDescription>{copy.description}</DrawerDescription>
							<div data-slot="drawer-body">{copy.body}</div>
							<div data-slot="drawer-actions">
								<DrawerClose render={<Button variant="soft" />}>{copy.close}</DrawerClose>
								<DrawerClose render={<Button variant="solid" />}>{copy.contact}</DrawerClose>
							</div>
						</DrawerContent>
					</Drawer>
				</div>
				<div className="dialog-preview__item">
					<h2>{copy.startHeading}</h2>
					<Drawer side="inline-start">
						<DrawerTrigger render={<Button variant="outline" />}>{copy.startTrigger}</DrawerTrigger>
						<DrawerBackdrop />
						<DrawerContent>
							<DrawerTitle>{copy.navTitle}</DrawerTitle>
							<DrawerDescription>{copy.navDesc}</DrawerDescription>
							<div data-slot="drawer-actions">
								<DrawerClose render={<Button variant="solid" />}>{copy.close}</DrawerClose>
							</div>
						</DrawerContent>
					</Drawer>
				</div>
				<div className="dialog-preview__item">
					<h2>{copy.bottomHeading}</h2>
					<Drawer side="bottom">
						<DrawerTrigger render={<Button variant="outline" />}>{copy.bottomTrigger}</DrawerTrigger>
						<DrawerBackdrop />
						<DrawerContent>
							<DrawerHandle aria-label={copy.handleLabel} />
							<DrawerTitle>{copy.bottomTitle}</DrawerTitle>
							<DrawerDescription>{copy.bottomDesc}</DrawerDescription>
							<div data-slot="drawer-actions">
								<DrawerClose render={<Button variant="solid" />}>{copy.close}</DrawerClose>
							</div>
						</DrawerContent>
					</Drawer>
				</div>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}

export function AlertDialogPreview({ locale, search, stream }: OverlayPreviewProps) {
	const ar = locale === "ar";
	const copy = ar
		? {
				back: "العودة إلى المعرض",
				eyebrow: "معاينة المكوّن",
				destructiveHeading: "تأكيد استرداد حرج",
				trigger: "استرداد مبلغ الطلب",
				title: "استرداد مبلغ الطلب #1044؟",
				description:
					"يعيد هذا الإجراء كامل المبلغ إلى بطاقة مدى المنتهية بـ ٤٤٢١ للعميل يوسف ناصر. لا يمكن التراجع عنه.",
				guard: "موافقة شخص مطلوبة. لا يستطيع بيزا تنفيذ الاسترداد دون تأكيد مو.",
				cancel: "الإبقاء على الطلب",
				confirm: "تأكيد الاسترداد",
				agentConfirm: "استرداد مبلغ الطلب #1044 إلى بطاقة العميل",
			}
		: {
				back: "Back to gallery",
				eyebrow: "Component preview",
				destructiveHeading: "Destructive refund confirmation",
				trigger: "Refund order #1044",
				title: "Refund order #1044?",
				description:
					"This returns the full amount to Yousef Nasser’s Mada card ending in 4421. This action cannot be undone.",
				guard: "Person confirmation required. Pisa cannot issue refunds without Moe’s approval.",
				cancel: "Keep order",
				confirm: "Confirm refund",
				agentConfirm: "Refund SAR 779.70 for order #1044 to Yousef Nasser’s Mada card",
			};
	return (
		<div className="gallery dialog-preview">
			<Link className="route-example" to="/components" search={search as never}>
				{copy.back}
			</Link>
			<p className="eyebrow">{copy.eyebrow}</p>
			<section className="dialog-preview__grid" aria-label={ar ? "أمثلة حوار التنبيه" : "AlertDialog examples"}>
				<div className="dialog-preview__item">
					<h2>{copy.destructiveHeading}</h2>
					<AlertDialog>
						<AlertDialogTrigger render={<Button variant="danger" />}>{copy.trigger}</AlertDialogTrigger>
						<AlertDialogBackdrop />
						<AlertDialogContent>
							<AlertDialogTitle>{copy.title}</AlertDialogTitle>
							<AlertDialogDescription>{copy.description}</AlertDialogDescription>
							<p data-slot="alert-dialog-guard">{copy.guard}</p>
							<div data-slot="alert-dialog-actions">
								<AlertDialogClose render={<Button variant="soft" />}>{copy.cancel}</AlertDialogClose>
								<AlertDialogClose
									value="confirm"
									data-agent-confirm={copy.agentConfirm}
									render={<Button variant="danger" />}
								>
									{copy.confirm}
								</AlertDialogClose>
							</div>
						</AlertDialogContent>
					</AlertDialog>
				</div>
			</section>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream ?? null} locale={locale} />
			</section>
		</div>
	);
}
