import type { ListAnnouncement } from "@ui-sdk/react/combobox";

export function arabicListAnnouncement(change: ListAnnouncement) {
	if (change.type === "removed") return `تمت إزالة ${change.label}`;
	if (change.loading) return "جارٍ التحميل.";
	return change.count === 0
		? "لا توجد نتائج."
		: `عدد النتائج: ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(change.count)}`;
}
