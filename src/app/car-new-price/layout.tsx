import type { Metadata } from "next";
import { jalaliDayMonth } from "@/lib/jalali-date";

const PAGE_URL = `${process.env.NEXT_PUBLIC_SITE_URL || "https://carmacheck.com"}/car-new-price`;

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const today = jalaliDayMonth();
  const title = "قیمت روز خودرو صفر | لیست قیمت ماشین صفر امروز";
  const description = `قیمت خودرو صفر و لیست قیمت ماشین صفر امروز ${today}. قیمت روز صفر کیلومتر داخلی، مونتاژی و وارداتی با تیپ و سال ساخت.`;

  return {
    title,
    description,
    keywords: [
      "قیمت خودرو صفر",
      "لیست قیمت خودرو صفر",
      "قیمت ماشین صفر",
      "قیمت صفر خودرو",
      "قیمت روز خودرو صفر",
      "قیمت صفر کیلومتر",
      "کارماچک",
    ],
    alternates: { canonical: PAGE_URL },
    openGraph: {
      title: `${title} | کارماچک`,
      description,
      url: PAGE_URL,
      type: "website",
      locale: "fa_IR",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | کارماچک`,
      description,
    },
  };
}

export default function CarNewPriceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
