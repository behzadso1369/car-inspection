import type { Metadata } from "next";

const PAGE_URL = `${process.env.NEXT_PUBLIC_SITE_URL || "https://carmacheck.com"}/car-price`;

const TITLE = "تخمین قیمت خودرو کارکرده | قیمت روز، رنگ و شاسی | کارماچک";
const DESCRIPTION =
  "تخمین و محاسبه رایگان قیمت خودرو کارکرده با قیمت روز و وضعیت رنگ و شاسی؛ برای مدل‌هایی که صفرشان موجود است و مدل‌هایی که تولیدشان متوقف شده.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "تخمین قیمت خودرو",
    "تخمین قیمت خودرو کارکرده",
    "محاسبه قیمت خودرو",
    "قیمت خودرو کارکرده",
    "قیمت گذاری خودرو",
    "محاسبه قیمت خودرو رایگان",
    "کارشناسی قیمت خودرو",
    "ارزیابی قیمت خودرو",
    "قیمت روز خودرو کارکرده",
    "کارماچک",
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
  },
};

export default function CarPriceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
