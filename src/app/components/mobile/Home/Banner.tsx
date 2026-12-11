type BannerData = {
  Slogan?: string | null;
};

type BannerProps = {
  data?: BannerData | string | null | unknown;
  /** وقتی بنر داخل هدر sticky بلاگ است، خودش sticky نباشد */
  pin?: boolean;
};

function sloganFromData(data?: BannerProps["data"]): string {
  if (data && typeof data === "object" && !Array.isArray(data) && "Slogan" in data) {
    const slogan = String((data as BannerData).Slogan ?? "").trim();
    if (slogan) return clarifyDiscountSlogan(slogan);
  }
  return "کارشناسی از حدود ۱٫۸ میلیون تومان";
}

function clarifyDiscountSlogan(slogan: string) {
  const mentionsBareDiscount =
    slogan.includes("تخفیف") &&
    (slogan.includes("میلیون") || slogan.includes("1") || slogan.includes("۱"));
  if (!mentionsBareDiscount) return slogan;
  return "کارشناسی از حدود ۱٫۸ میلیون؛ تخفیف روی قیمت نهایی";
}

export default function Banner({ data, pin = true }: BannerProps = {}) {
    const slogan = sloganFromData(data);

    return (
        <header
          className={`banner-bg-pattern bg-primary px-3 text-white sm:px-4 ${
            pin ? "sticky top-0 z-[60]" : "relative z-auto"
          } pt-[env(safe-area-inset-top,0px)]`}
        >
            <div className="flex h-11 w-full items-center justify-between gap-2">
            <div className="flex min-w-0 items-center">
            <img src="/car-approved.svg" width={24} height={24} alt="" aria-hidden="true" className="shrink-0" fetchPriority="low" decoding="async"/>
            <strong className="font-IranSans text-[#FFFBFB] text-[11px] sm:text-sm mx-1 min-w-0 truncate font-bold">
              {slogan}
            </strong>
            </div>
            <a
              className="banner-cta shrink-0 inline-flex items-center gap-1 rounded-full font-IranSans font-bold text-[11px] sm:text-sm leading-none bg-[#FFD54F] text-[#1A237E] px-3.5 py-2 hover:bg-[#FFC107] hover:scale-[1.04] active:scale-[0.97] transition-transform"
              href="/car-inspection"
            >
              رزرو کارشناس
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M7.5 2.5 4 6l3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>
            </div>
        </header>
    )
}
