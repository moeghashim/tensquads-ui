import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { expect, test } from "@playwright/test";
import { createTensquadsLibrary, getRegisteredComponents } from "../../packages/ui/src/openui";
import { filterOpenUIComponents } from "../helpers/e2e-filters";

const componentsToVerify = filterOpenUIComponents(getRegisteredComponents(), process.env.OPENUI_COMPONENTS);

for (const locale of ["en", "ar"] as const) {
	test(`every component fixture parses and renders in ${locale}`, async ({ page }) => {
		test.setTimeout(120_000);
		for (const component of componentsToVerify) {
			const fixture = readFileSync(
				`packages/ui/src/react/${component.name}/${component.name}.fixture.${locale}.txt`,
				"utf8",
			);
			const parsed = createParser(createTensquadsLibrary(locale).toJSONSchema()).parse(fixture);
			expect(parsed?.root).toBeTruthy();
			expect(parsed?.meta.errors).toEqual([]);
			await page.goto(
				`/components/${component.name}?locale=${locale}&dir=${locale === "ar" ? "rtl" : "ltr"}&theme=light`,
			);
			await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
			await expect(page.getByRole("heading", { name: component.name, level: 1, exact: true })).toBeVisible();
			const fixtureRegion = page.getByRole("region", {
				name: locale === "en" ? "OpenUI fixture" : "عينة OpenUI",
			});
			if (component.name === "Button") {
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Continue" : "متابعة" }),
				).toBeVisible();
			} else if (component.name === "Form") {
				const form = page.getByRole("form", { name: locale === "en" ? "Project" : "المشروع", exact: true });
				await expect(
					form.getByRole("textbox", { name: locale === "en" ? "Project name" : "اسم المشروع" }),
				).toHaveValue(locale === "en" ? "Northstar" : "بنّاء");
				await expect(form.getByRole("textbox", { name: locale === "en" ? "Owner" : "المسؤول" })).toHaveValue(
					locale === "en" ? "Moe" : "محمد",
				);
				await expect(
					form.getByRole("button", { name: locale === "en" ? "Save project" : "حفظ المشروع" }),
				).toBeVisible();
			} else if (component.name === "Badge") {
				const badge = fixtureRegion.getByText(locale === "en" ? "Ready" : "جاهز", { exact: true });
				await expect(badge).toBeVisible();
				await expect(badge).toHaveJSProperty("tagName", "SPAN");
			} else if (component.name === "Chip") {
				const chip = fixtureRegion.getByRole("link", { name: "response_schema" });
				await expect(chip).toBeVisible();
				await expect(chip.locator(".ts-chip__icon")).toHaveText("◇");
				await expect(chip).toHaveAttribute("href", "#response_schema");
			} else if (component.name === "Menu") {
				const trigger = fixtureRegion.getByRole("button", { name: locale === "en" ? "Actions" : "الإجراءات" });
				await expect(trigger).toBeVisible();
				// The server-rendered trigger is visible before its keyboard handler hydrates.
				await expect(async () => {
					if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.press("Enter");
					await expect(trigger).toHaveAttribute("aria-expanded", "true", { timeout: 750 });
				}).toPass({ timeout: 5_000 });
				await expect(
					fixtureRegion.getByRole("menuitem", { name: locale === "en" ? "Open project" : "فتح المشروع" }),
				).toBeVisible();
			} else if (component.name === "Tooltip") {
				const trigger = fixtureRegion.getByRole("button", { name: locale === "en" ? "Add item" : "إضافة عنصر" });
				await expect(trigger).toBeVisible();
				await expect(trigger).toHaveAttribute("aria-describedby", /.+/);
			} else if (component.name === "Squadmate") {
				const image = fixtureRegion.getByRole("img", {
					name: locale === "en" ? "Petra, Planning" : "بترا، تخطيط",
				});
				await expect(image).toBeVisible();
				await expect(image).toHaveCSS("width", "64px");
				await expect(image).toHaveCSS("height", "64px");
				const animated = fixtureRegion.locator('.ts-squadmate[data-animated][data-state="running"]');
				await expect(animated).toHaveCount(1);
				await expect(
					animated.getByRole("img", {
						name: locale === "en" ? "Petra, Running skill" : "بترا، قيد العمل",
					}),
				).toBeVisible();
			} else if (component.name === "Dialog") {
				const trigger = locale === "en" ? "Review" : "مراجعة";
				await expect(fixtureRegion.getByRole("button", { name: trigger })).toBeVisible();
				await fixtureRegion.getByRole("button", { name: trigger }).click();
				const dialog = page.getByRole("dialog", {
					name: locale === "en" ? "Review request" : "مراجعة الطلب",
				});
				await expect(dialog).toBeVisible();
				await expect(dialog).not.toHaveAttribute("data-starting-style");
				await expect(dialog).toHaveCSS("opacity", "1");
				const action = dialog.getByRole("button", { name: locale === "en" ? "Add member" : "إضافة العضو" });
				await action.focus();
				await page.keyboard.press("Enter");
				await expect(dialog).toHaveCount(0);
				await expect(fixtureRegion.getByRole("button", { name: trigger })).toBeFocused();
			} else if (component.name === "AlertDialog") {
				const trigger = locale === "en" ? "Refund order" : "استرداد الطلب";
				await expect(fixtureRegion.getByRole("button", { name: trigger })).toBeVisible();
				await fixtureRegion.getByRole("button", { name: trigger }).click();
				const dialog = page.getByRole("alertdialog", {
					name: locale === "en" ? "Refund order #1044?" : "استرداد مبلغ الطلب #1044؟",
				});
				await expect(dialog).toBeVisible();
				await expect(
					dialog.getByRole("button", { name: locale === "en" ? "Keep order" : "الإبقاء على الطلب" }),
				).toBeFocused();
				await page.keyboard.press("Escape");
				await expect(dialog).toHaveCount(0);
			} else if (component.name === "Drawer") {
				const trigger = locale === "en" ? "Order details" : "تفاصيل الطلب";
				await expect(fixtureRegion.getByRole("button", { name: trigger })).toBeVisible();
				await fixtureRegion.getByRole("button", { name: trigger }).click();
				const dialog = page.getByRole("dialog", {
					name: locale === "en" ? "Order #1044" : "الطلب #1044",
				});
				await expect(dialog).toBeVisible();
				await page.keyboard.press("Escape");
				await expect(dialog).toHaveCount(0);
			} else if (component.name === "Popover") {
				const trigger = locale === "en" ? "Assign courier" : "تعيين المندوب";
				await expect(fixtureRegion.getByRole("button", { name: trigger })).toBeVisible();
				await fixtureRegion.getByRole("button", { name: trigger }).click();
				const popover = page.getByRole("dialog", {
					name: locale === "en" ? "Dispatch settings" : "إعدادات التوصيل",
				});
				await expect(popover).toBeVisible();
				await page.keyboard.press("Escape");
				await expect(popover).toHaveCount(0);
			} else if (component.name === "HoverCard") {
				const link = fixtureRegion.getByRole("link", { name: locale === "en" ? "Pisa" : "بيزا" });
				await expect(link).toBeVisible();
				await expect(link).toHaveAttribute("href", "#pisa");
			} else if (component.name === "Tabs") {
				await expect(
					fixtureRegion.getByRole("tablist", { name: locale === "en" ? "Catalog sections" : "أقسام الكتالوج" }),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("tab", { name: locale === "en" ? "Overview" : "نظرة عامة" }),
				).toHaveAttribute("aria-selected", "true");
			} else if (component.name === "Accordion") {
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? "Same-day Riyadh delivery rules" : "قواعد التوصيل في اليوم نفسه بالرياض",
					}),
				).toHaveAttribute("aria-expanded", "true");
			} else if (component.name === "Pagination") {
				await expect(
					fixtureRegion.getByRole("navigation", {
						name: locale === "en" ? "Orders pagination" : "ترقيم صفحات الطلبات",
					}),
				).toBeVisible();
				await expect(fixtureRegion.getByRole("button", { name: "3" })).toHaveAttribute("aria-current", "page");
			} else if (component.name === "Tree") {
				await expect(
					fixtureRegion.getByRole("tree", { name: locale === "en" ? "Store catalog" : "كتالوج المتجر" }),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("treeitem", { name: locale === "en" ? "Stoneware mugs" : "الأكواب الفخارية" }),
				).toHaveAttribute("aria-selected", "true");
			} else if (component.name === "Breadcrumbs") {
				await expect(
					fixtureRegion.getByRole("navigation", { name: locale === "en" ? "Breadcrumb" : "مسار التنقل" }),
				).toBeVisible();
				await expect(fixtureRegion.getByText("#1044")).toHaveAttribute("aria-current", "page");
			} else if (component.name === "DateRangePicker") {
				const ar = locale === "ar";
				const picker = fixtureRegion.getByRole("button", { name: ar ? "نطاق تاريخ الطلبات" : "Orders date range" });
				await expect(picker).toHaveAccessibleDescription(ar ? /١٠.*٢٣/ : "Oct 10, 2026 – Oct 23, 2026");
				await expect(
					fixtureRegion.getByRole("textbox", { name: ar ? "تاريخ البداية" : "Start date" }),
				).toBeVisible();
				await expect(fixtureRegion.getByRole("textbox", { name: ar ? "تاريخ النهاية" : "End date" })).toBeVisible();
			} else if (component.name === "Switch") {
				await expect(
					fixtureRegion.getByRole("switch", { name: locale === "en" ? "Product updates" : "تحديثات المنتج" }),
				).toBeVisible();
			} else if (component.name === "Checkbox") {
				await expect(
					fixtureRegion.getByRole("checkbox", {
						name: locale === "en" ? "Auto-assign to Pisa" : "إسناد تلقائي إلى بيزا",
					}),
				).toBeVisible();
			} else if (component.name === "Radio") {
				await expect(
					fixtureRegion.getByRole("radiogroup", {
						name: locale === "en" ? "Fulfillment channel" : "قناة التنفيذ",
					}),
				).toBeVisible();
			} else if (component.name === "Select") {
				await expect(
					fixtureRegion.getByRole("combobox", {
						name: locale === "en" ? "Assigned squadmate" : "عضو الفريق المكلّف",
					}),
				).toBeVisible();
			} else if (component.name === "Combobox") {
				await expect(
					fixtureRegion.getByRole("combobox", {
						name: locale === "en" ? "Destination city" : "مدينة الشحن",
					}),
				).toBeVisible();
			} else if (component.name === "Autocomplete") {
				await expect(
					fixtureRegion.getByRole("combobox", {
						name: locale === "en" ? "Product SKU or title" : "رمز المنتج أو اسمه",
					}),
				).toBeVisible();
			} else if (component.name === "Slider") {
				await expect(
					fixtureRegion.getByRole("slider", {
						name: locale === "en" ? "Auto-approve threshold" : "حد الموافقة التلقائية",
					}),
				).toBeVisible();
			} else if (component.name === "Rating") {
				await expect(
					fixtureRegion.getByRole("radiogroup", {
						name: locale === "en" ? "Delivery experience" : "تجربة التوصيل",
					}),
				).toBeVisible();
			} else if (component.name === "Textarea") {
				await expect(
					fixtureRegion.getByRole("textbox", {
						name: locale === "en" ? "Packing note" : "ملاحظة التغليف",
					}),
				).toBeVisible();
			} else if (component.name === "NumberInput") {
				await expect(
					fixtureRegion.getByRole("textbox", {
						name: locale === "en" ? "Daily auto-refund cap (SAR)" : "سقف الاسترداد التلقائي اليومي (ر.س.)",
					}),
				).toBeVisible();
			} else if (component.name === "TimeInput") {
				await expect(
					fixtureRegion.getByRole("group", {
						name: locale === "en" ? "Same-day dispatch cutoff" : "آخر موعد لشحن اليوم نفسه",
					}),
				).toBeVisible();
			} else if (component.name === "TokenInput") {
				await expect(
					fixtureRegion.getByRole("textbox", {
						name: locale === "en" ? "Allowed shipping zones" : "مناطق الشحن المسموحة",
					}),
				).toBeVisible();
			} else if (component.name === "FileInput") {
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? /Choose file/ : /اختيار ملف/,
					}),
				).toBeVisible();
			} else if (component.name === "SegmentedControl") {
				await expect(
					fixtureRegion.getByRole("radiogroup", { name: locale === "en" ? "View" : "العرض" }),
				).toBeVisible();
			} else if (component.name === "Card") {
				await expect(
					fixtureRegion.getByRole("heading", { name: locale === "en" ? "Revenue" : "الإيرادات" }),
				).toBeVisible();
				await expect(fixtureRegion.getByText(locale === "en" ? "Orders" : "الطلبات")).toBeVisible();
			} else if (component.name === "PageHeader") {
				await expect(
					fixtureRegion.getByRole("heading", { name: locale === "en" ? "Overview" : "نظرة عامة" }),
				).toBeVisible();
			} else if (component.name === "StatTile") {
				await expect(fixtureRegion.getByText(locale === "en" ? "Revenue" : "الإيرادات")).toBeVisible();
				const sparkline = fixtureRegion.getByRole("img", {
					name: locale === "en" ? "Revenue" : "الإيرادات",
				});
				await expect(sparkline).toBeVisible();
				await expect(sparkline).toHaveCSS("transform", locale === "en" ? "none" : "matrix(-1, 0, 0, 1, 0, 0)");
			} else if (component.name === "ApprovalCard") {
				await expect(
					fixtureRegion.getByRole("heading", { name: locale === "en" ? "Refund" : "استرداد" }),
				).toBeVisible();
				await expect(fixtureRegion.getByText("ApprovalDecision")).toHaveCount(0);
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Allow once" : "السماح مرة واحدة" }),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Always allow" : "السماح دائمًا" }),
				).toBeVisible();
			} else if (component.name === "BulkGeneration") {
				await expect(
					fixtureRegion.getByRole("heading", {
						name: locale === "en" ? "Product descriptions · AR + EN" : "أوصاف المنتجات · عربي وإنجليزي",
					}),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Apply 1" : "تطبيق ١" }),
				).toBeVisible();
			} else if (["BarChart", "Bars", "Distribution"].includes(component.name)) {
				const slot = component.name === "BarChart" ? "bar-chart" : component.name.toLowerCase();
				await expect(fixtureRegion.locator(`[data-slot="${slot}"]`)).toBeVisible();
			} else if (component.name === "DataTable" || component.name === "HoursGrid") {
				await expect(fixtureRegion.getByRole("table")).toBeVisible();
			} else if (component.name === "ReportCard") {
				await expect(
					fixtureRegion.getByRole("button", {
						name:
							locale === "en"
								? "Open full report: Burger places near you"
								: "افتح التقرير الكامل: مطاعم البرجر القريبة منك",
					}),
				).toBeVisible();
			} else if (component.name === "InsightCard") {
				await expect(fixtureRegion.locator('[data-slot="insight-card"]')).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Use this" : "استخدم هذا" }),
				).toHaveAttribute("aria-pressed", "false");
			} else if (component.name === "RecordTable") {
				await expect(fixtureRegion.getByRole("grid")).toBeVisible();
			} else if (component.name === "AreaMap") {
				const map = fixtureRegion.getByRole("region", {
					name: locale === "en" ? "Burger places near your spot" : "مطاعم البرجر قرب موقعك",
				});
				await map.scrollIntoViewIfNeeded();
				await expect(map.locator('[data-slot="area-map-pin"]')).toHaveCount(6);
				await expect(map.locator('[data-slot="area-map-pin"][aria-pressed="true"]')).toHaveCount(1);
			} else if (component.name === "CompetitorMap") {
				await expect(
					fixtureRegion.getByRole("region", {
						name: locale === "en" ? "Olaya District · 2 km" : "حي العليا، ٢ كم",
					}),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? "1, Griddle & Co." : "١، غريدل آند كو",
					}),
				).toHaveAttribute("aria-pressed", "true");
			} else if (component.name === "ScatterPlot") {
				await expect(
					fixtureRegion.getByRole("region", {
						name: locale === "en" ? "Price against rating" : "السعر مقابل التقييم",
					}),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? /Griddle & Co\./ : /غريدل آند كو/,
					}),
				).toHaveAttribute("aria-pressed", "true");
			} else if (component.name === "EmptyState") {
				await expect(fixtureRegion.locator("[data-slot='empty-state']")).toBeVisible();
			} else if (component.name === "WorkflowCard") {
				const card = fixtureRegion.getByRole("article");
				await expect(card.getByText(locale === "en" ? "Stock alerts" : "تنبيهات المخزون")).toBeVisible();
				await expect(card.getByText(locale === "en" ? "Live" : "منشور", { exact: true })).toBeVisible();
				await expect(card.getByRole("link")).toHaveCount(0);
				await expect(card.getByRole("button")).toHaveCount(0);
			} else if (component.name === "GoalCard") {
				const card = fixtureRegion.getByRole("article");
				await expect(
					card.getByRole("meter", { name: locale === "en" ? "Goal progress" : "تقدم الهدف" }),
				).toHaveAttribute("aria-valuenow", "61");
				await expect(card.getByRole("button", { name: locale === "en" ? "Run now" : "تشغيل الآن" })).toHaveCount(0);
				await expect(card.getByRole("button", { name: locale === "en" ? "Skip" : "تخطي" })).toHaveCount(0);
				await expect(card.getByRole("button", { name: locale === "en" ? "Review" : "مراجعة" })).toHaveCount(0);
				await expect(
					card.getByText(
						locale === "en" ? "Waiting on Moe to approve variance" : "بانتظار موافقة مو على فرق الرسوم",
					),
				).toBeVisible();
			} else if (component.name === "ActivityFeed") {
				await expect(fixtureRegion.locator("[data-slot='activity-feed']")).toBeVisible();
				await expect(
					fixtureRegion.getByRole("heading", {
						name: locale === "en" ? "Live research feed" : "سجل البحث المباشر",
					}),
				).toBeVisible();
				await expect(fixtureRegion.locator("[data-slot='activity-feed-step']")).toHaveCount(3);
			} else if (component.name === "LiveRuns") {
				await expect(fixtureRegion.locator("[data-slot='live-runs']")).toBeVisible();
			} else if (component.name === "StageTrack") {
				await expect(fixtureRegion.locator("[data-slot='stage-track']")).toBeVisible();
				await expect(
					fixtureRegion.getByRole("listitem", {
						name: locale === "en" ? "Market, current" : "السوق، حاليًا",
					}),
				).toHaveAttribute("aria-current", "step");
			} else if (component.name === "BuildStatus") {
				await expect(fixtureRegion.locator("[data-slot='build-status']")).toBeVisible();
				await expect(
					fixtureRegion.getByRole("img", {
						name: locale === "en" ? "Step 2 of 5, Market" : "الخطوة ٢ من ٥، السوق",
					}),
				).toBeVisible();
			} else if (component.name === "TaskQueue") {
				await expect(fixtureRegion.locator("[data-slot='task-queue']")).toBeVisible();
			} else if (component.name === "SiteBuildMap") {
				await expect(fixtureRegion.locator("[data-slot='site-build-map']")).toBeVisible();
				await expect(fixtureRegion.locator("[data-slot='site-build-map-slot']")).toHaveCount(4);
				await expect(
					fixtureRegion.getByRole("listitem").filter({
						hasText: locale === "en" ? "Order & checkout: Building" : "الطلب والدفع: قيد البناء",
					}),
				).toHaveAttribute("data-state", "building");
			} else if (component.name === "WebsiteBuildFrame") {
				await expect(fixtureRegion.locator("[data-slot='website-build-frame']")).toBeVisible();
				await expect(fixtureRegion.getByText("nightgriddle.sa")).toBeVisible();
			} else if (component.name === "ChatLauncher") {
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? /Ask Petra.*4 waiting/ : /اسأل بيترا.*٤ بانتظارك/,
					}),
				).toBeVisible();
			} else if (component.name === "Avatar") {
				await expect(
					fixtureRegion.getByRole("img", {
						name: locale === "en" ? "Petra, Running skill" : "بترا، قيد العمل",
					}),
				).toBeVisible();
				await expect(fixtureRegion.locator(".ts-avatar__presence")).toHaveAttribute("data-presence", "online");
			} else if (component.name === "AvatarStack") {
				await expect(fixtureRegion.locator('[data-slot="avatar-stack"]')).toBeVisible();
				await expect(fixtureRegion.locator('[data-slot="avatar"]')).toHaveCount(3);
				await expect(fixtureRegion.locator(".ts-avatar__presence")).toHaveCount(3);
				await expect(fixtureRegion.locator('[data-slot="avatar-stack-overflow"]')).toContainText(
					locale === "en" ? "+2" : "+٢",
				);
			} else if (component.name === "Progress") {
				await expect(
					fixtureRegion.getByRole("progressbar", {
						name: locale === "en" ? "Prepare express dispatch" : "تجهيز الشحن السريع",
					}),
				).toHaveAttribute("aria-valuenow", "60");
			} else if (component.name === "RunWaterfall") {
				await expect(
					fixtureRegion.getByRole("treegrid", {
						name:
							locale === "en" ? "Research the Riyadh home-goods market" : "بحث سوق الأدوات المنزلية في الرياض",
					}),
				).toBeVisible();
			} else if (component.name === "Timeline") {
				await expect(
					fixtureRegion.getByRole("list", {
						name: locale === "en" ? "Run timeline" : "الخط الزمني للمهمة",
					}),
				).toBeVisible();
				await expect(fixtureRegion.getByRole("listitem")).toHaveCount(3);
			} else if (component.name === "AgentRun") {
				await expect(
					fixtureRegion.getByRole("article", {
						name:
							locale === "en"
								? "Draft dispatch confirmation — Kyoto, Done"
								: "إعداد رسالة تأكيد الشحن — كيوتو، تم",
					}),
				).toBeVisible();
				await expect(fixtureRegion.getByRole("button", { name: locale === "en" ? "Ship" : "إرسال" })).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "View draft" : "عرض المسودة" }),
				).toBeVisible();
			} else if (component.name === "Citation") {
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Source 1" : "المصدر ١" }),
				).toBeVisible();
			} else if (component.name === "CodeBlock") {
				await expect(fixtureRegion.getByText("verify-webhook.ts")).toBeVisible();
				await expect(fixtureRegion.getByRole("button", { name: locale === "en" ? "Copy" : "نسخ" })).toBeVisible();
			} else if (component.name === "CopyButton") {
				await expect(fixtureRegion.getByRole("button", { name: locale === "en" ? "Copy" : "نسخ" })).toBeVisible();
			} else if (component.name === "CopyField") {
				await expect(
					fixtureRegion.getByRole("textbox", { name: locale === "en" ? "Webhook URL" : "رابط الويبهوك" }),
				).toHaveValue("https://api.tensquads.com/v1/webhooks/orders");
			} else if (component.name === "SplitButton") {
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Export" : "تصدير", exact: true }),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? "More export options" : "خيارات تصدير إضافية",
					}),
				).toBeVisible();
			} else if (component.name === "Suggestions") {
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? "Draft the carrier claim" : "إعداد مطالبة الشحن",
					}),
				).toBeVisible();
			} else if (component.name === "StarterCards") {
				await expect(
					fixtureRegion.getByRole("button", {
						name: locale === "en" ? /Review this week's revenue/ : /مراجعة إيرادات الأسبوع/,
					}),
				).toBeVisible();
			} else if (component.name === "GenerationQueue") {
				await expect(
					fixtureRegion.getByRole("heading", {
						name: locale === "en" ? "Catalog studio queue" : "طابور استوديو الكتالوج",
					}),
				).toBeVisible();
				await expect(
					fixtureRegion.getByRole("radiogroup", {
						name: locale === "en" ? "Filter by media type" : "تصفية حسب نوع الوسائط",
					}),
				).toBeVisible();
			} else if (component.name === "Meter") {
				const meter = fixtureRegion.getByRole("meter", {
					name: locale === "en" ? "Same-day SLA compliance" : "الالتزام بتوصيل اليوم نفسه",
				});
				await expect(meter).toBeVisible();
				await expect(meter).toHaveAttribute("aria-valuenow", "94");
			} else if (component.name === "Skeleton") {
				const status = fixtureRegion.getByRole("status", {
					name: locale === "en" ? "Loading order summary" : "جاري تحميل ملخص الطلب",
				});
				await expect(status).toBeVisible();
				await expect(status).toHaveAttribute("aria-busy", "true");
			} else if (component.name === "Kbd") {
				const group = fixtureRegion.locator("[data-slot='kbd-group']");
				await expect(group).toBeVisible();
				await expect(group).toHaveAttribute("dir", "ltr");
				await expect(group.locator("kbd")).toHaveCount(2);
			} else if (component.name === "AlertBanner") {
				const banner = fixtureRegion.locator('[data-slot="alert-banner"]');
				await expect(banner).toBeVisible();
				await expect(banner).toHaveAttribute("data-tone", "warning");
				const label = locale === "en" ? "Restock" : "إعادة التخزين";
				await banner.getByRole("button", { name: label }).click();
				const actions = fixtureRegion.getByRole("status", {
					name: locale === "en" ? "Banner actions" : "إجراءات التنبيه",
				});
				await expect
					.poll(async () => JSON.parse((await actions.textContent()) ?? "[]"))
					.toEqual([
						expect.objectContaining({ type: "AlertBannerAction", params: { label }, formName: "AlertBanner" }),
					]);
				await banner.getByRole("button", { name: locale === "en" ? "Dismiss" : "إغلاق" }).click();
				await expect(banner).not.toBeVisible();
				await expect
					.poll(async () => JSON.parse((await actions.textContent()) ?? "[]"))
					.toEqual([
						expect.objectContaining({ type: "AlertBannerAction", params: { label } }),
						expect.objectContaining({ type: "AlertBannerDismiss", formName: "AlertBanner" }),
					]);
			} else if (component.name === "RollingNumber") {
				await expect(fixtureRegion.locator('[data-slot="rolling-number"] [aria-live="polite"]')).toContainText(
					locale === "en" ? "14,820.50" : "١٤٬٨٢٠٫٥٠",
				);
			} else if (component.name === "CurrencyInput") {
				await expect(
					fixtureRegion.getByRole("textbox", { name: locale === "en" ? "Credit limit" : "حد الائتمان" }),
				).toHaveValue(locale === "en" ? "1,250.50" : "١٬٢٥٠٫٥٠");
			} else if (component.name === "PhoneInput") {
				await expect(
					fixtureRegion.getByRole("textbox", { name: locale === "en" ? "Mobile number" : "رقم الجوال" }),
				).toHaveValue("55 412 8890");
			} else if (component.name === "StatusIcon") {
				await expect(fixtureRegion.locator('[data-slot="status-icon"]')).toHaveAttribute(
					"data-status",
					"in-progress",
				);
			} else if (component.name === "SearchActivity") {
				const scene = fixtureRegion.locator('[data-slot="search-activity"]');
				await expect(scene).toHaveAttribute("data-state", "searching");
				await expect(scene.locator('[data-slot="search-activity-pill"]')).toHaveCount(8);
				await expect(
					fixtureRegion.getByRole("listitem").filter({
						hasText: locale === "en" ? "Reviews: Reading" : "التقييمات: قيد القراءة",
					}),
				).toHaveCount(1);
			} else if (component.name === "LineChart") {
				const name = locale === "en" ? "Sales by day in SAR" : "المبيعات اليومية بالريال";
				await expect(fixtureRegion.getByRole("slider", { name })).toBeVisible();
				// The card has the same title, so the chart hides its caption.
				await expect(fixtureRegion.getByText(name, { exact: true }).filter({ visible: true })).toHaveCount(1);
			} else if (component.name === "VideoPlayer") {
				await expect(fixtureRegion.locator('[data-slot="video-player"]')).toBeVisible();
				await expect(
					fixtureRegion.getByRole("button", { name: locale === "en" ? "Play" : "تشغيل" }).first(),
				).toBeVisible();
			} else {
				const label =
					component.name === "Input"
						? locale === "en"
							? "Search projects"
							: "ابحث عن المشاريع"
						: locale === "en"
							? "Project name"
							: "اسم المشروع";
				await expect(fixtureRegion.getByRole("textbox", { name: label })).toBeVisible();
			}
		}
	});
}

test("home demo fixture lines parse in both locales", () => {
	for (const locale of ["en", "ar"] as const) {
		const fixture = readFileSync(`apps/preview/src/fixtures/home-demo.fixture.${locale}.txt`, "utf8");
		for (const line of fixture.trim().split("\n")) {
			const parsed = createParser(createTensquadsLibrary(locale).toJSONSchema()).parse(line);
			expect(parsed.root).toBeTruthy();
			expect(parsed.meta.errors).toEqual([]);
		}
	}
});
