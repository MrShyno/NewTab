export type JalaliEvent = {
  title: string;
  holiday: boolean;
};

const SHAMSI_EVENTS: Record<string, JalaliEvent[]> = {
  "1-1": [{ title: "جشن نوروز / آغاز سال نو", holiday: true }],
  "1-2": [{ title: "عید نوروز", holiday: true }],
  "1-3": [{ title: "عید نوروز", holiday: true }],
  "1-4": [{ title: "عید نوروز", holiday: true }],
  "1-6": [{ title: "روز امید و شادباش‌نویسی", holiday: false }],
  "1-12": [{ title: "روز جمهوری اسلامی ایران", holiday: true }],
  "1-13": [{ title: "جشن سیزده‌بدر / روز طبیعت", holiday: true }],
  "1-19": [{ title: "جشن فروردینگان", holiday: false }],
  "1-25": [{ title: "روز بزرگداشت عطار نیشابوری", holiday: false }],
  "2-1": [{ title: "روز بزرگداشت سعدی", holiday: false }],
  "2-3": [{ title: "روز بزرگداشت شیخ بهایی / روز معمار", holiday: false }],
  "2-10": [{ title: "روز ملی خلیج فارس", holiday: false }],
  "2-12": [{ title: "روز معلم", holiday: false }],
  "2-25": [{ title: "روز پاسداشت زبان فارسی و بزرگداشت فردوسی", holiday: false }],
  "2-28": [{ title: "روز بزرگداشت حکیم عمر خیام", holiday: false }],
  "3-1": [{ title: "روز بهره‌وری و بهینه‌سازی مصرف", holiday: false }],
  "3-3": [{ title: "سالروز آزادسازی خرمشهر", holiday: false }],
  "3-14": [{ title: "رحلت امام خمینی (ره)", holiday: true }],
  "3-15": [{ title: "قیام ۱۵ خرداد", holiday: true }],
  "4-1": [{ title: "جشن آب‌پاشان / آغاز تابستان", holiday: false }],
  "4-10": [{ title: "جشن تیرگان", holiday: false }],
  "4-14": [{ title: "روز قلم", holiday: false }],
  "5-7": [{ title: "جشن امردادگان", holiday: false }],
  "5-17": [{ title: "روز خبرنگار", holiday: false }],
  "6-1": [{ title: "روز پزشک / بزرگداشت بوعلی سینا", holiday: false }],
  "6-4": [{ title: "روز کارمند / جشن شهریورگان", holiday: false }],
  "6-5": [{ title: "روز داروساز / بزرگداشت زکریای رازی", holiday: false }],
  "6-21": [{ title: "روز سینما", holiday: false }],
  "6-27": [{ title: "روز شعر و ادب فارسی / بزرگداشت شهریار", holiday: false }],
  "7-1": [{ title: "آغاز پاییز و سال تحصیلی", holiday: false }],
  "7-8": [{ title: "روز بزرگداشت مولوی", holiday: false }],
  "7-16": [{ title: "جشن مهرگان", holiday: false }],
  "7-20": [{ title: "روز بزرگداشت حافظ", holiday: false }],
  "8-7": [{ title: "روز بزرگداشت کوروش بزرگ", holiday: false }],
  "8-10": [{ title: "جشن آبانگان", holiday: false }],
  "8-13": [{ title: "روز دانش‌آموز", holiday: false }],
  "9-9": [{ title: "جشن آذرگان", holiday: false }],
  "9-16": [{ title: "روز دانشجو", holiday: false }],
  "9-30": [{ title: "شب یلدا (چله)", holiday: false }],
  "10-1": [{ title: "آغاز زمستان / جشن دیگان", holiday: false }],
  "10-5": [{ title: "روز ایمنی در برابر زلزله", holiday: false }],
  "11-2": [{ title: "جشن بهمنگان", holiday: false }],
  "11-10": [{ title: "جشن سده", holiday: false }],
  "11-22": [{ title: "پیروزی انقلاب اسلامی ایران", holiday: true }],
  "12-5": [{ title: "جشن سپندارمذگان / روز مهندس", holiday: false }],
  "12-15": [{ title: "روز درختکاری", holiday: false }],
  "12-29": [{ title: "روز ملی شدن صنعت نفت ایران", holiday: true }],
};

export function getJalaliEvents(month: number, day: number): JalaliEvent[] {
  return SHAMSI_EVENTS[`${month}-${day}`] ?? [];
}
