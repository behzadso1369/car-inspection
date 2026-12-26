const DISCOUNT_STORAGE_KEY = "inspectionDiscountAmount";

export type DefaultDiscount = {
  Id?: number;
  Code?: string | null;
  Title?: string | null;
  DiscountType?: number;
  DiscountAmount?: number | null;
  DiscountPercent?: number | null;
  MaxDiscountAmount?: number | null;
};

/** @deprecated Use DefaultDiscount.DiscountAmount from API instead */
export const FESTIVAL_DISCOUNT = 1_000_000;

export function resolveDiscountAmount(
  source?:
    | { DefaultDiscount?: DefaultDiscount | null }
    | DefaultDiscount
    | number
    | null,
  fallback = 0
): number {
  if (typeof source === "number") {
    return Number.isFinite(source) ? Math.max(0, source) : Math.max(0, fallback);
  }
  if (!source || typeof source !== "object") {
    return Math.max(0, fallback);
  }

  const nested = "DefaultDiscount" in source ? source.DefaultDiscount : source;
  const amount = Number(
    (nested as DefaultDiscount | null | undefined)?.DiscountAmount ?? NaN
  );
  if (Number.isFinite(amount) && amount >= 0) {
    return amount;
  }
  return Math.max(0, fallback);
}

export function persistDefaultDiscountAmount(amount: number) {
  if (typeof window === "undefined") return;
  localStorage.setItem(DISCOUNT_STORAGE_KEY, String(Math.max(0, amount)));
}

export function readStoredDefaultDiscountAmount(): number {
  if (typeof window === "undefined") return 0;
  const stored = Number(localStorage.getItem(DISCOUNT_STORAGE_KEY) || 0);
  return Number.isFinite(stored) ? Math.max(0, stored) : 0;
}

export function getInspectionPrices(
  data: {
    OurPrice?: number;
    AdditionalCost?: number;
  },
  discountAmount?: number
) {
  const fullPrice =
    data?.AdditionalCost && data.AdditionalCost > 0
      ? (data.OurPrice ?? 0) + data.AdditionalCost
      : (data.OurPrice ?? 0);

  const discount = Math.max(
    0,
    discountAmount ?? readStoredDefaultDiscountAmount()
  );

  return {
    fullPrice,
    discountedPrice: Math.max(0, fullPrice - discount),
  };
}

export function formatDiscountBadge(discountAmount: number) {
  if (discountAmount >= 1_000_000 && discountAmount % 1_000_000 === 0) {
    const millions = discountAmount / 1_000_000;
    return `${millions.toLocaleString("fa-IR")} میلیون تخفیف`;
  }
  return `${discountAmount.toLocaleString("fa-IR")} تخفیف`;
}

export function persistInspectionPrices(
  fullPrice: number,
  discountedPrice: number,
  method: string
) {
  if (typeof window === "undefined") return;
  localStorage.setItem("inspectionFullPrice", String(fullPrice));
  localStorage.setItem("inspectionPrice", String(discountedPrice));
  localStorage.setItem("inspectionMethod", method);
}

export function readStoredInspectionPrices() {
  if (typeof window === "undefined") {
    return { fullPrice: 0, discountedPrice: 0, method: "" };
  }
  return {
    fullPrice: Number(localStorage.getItem("inspectionFullPrice") || 0),
    discountedPrice: Number(localStorage.getItem("inspectionPrice") || 0),
    method: localStorage.getItem("inspectionMethod") || "",
  };
}
