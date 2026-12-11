"use client";

import { useEffect, useState } from "react";
import {
  formatDiscountBadge,
  readStoredInspectionPrices,
} from "../lib/pricing";

type DiscountPriceDisplayProps = {
  fullPrice: number;
  discountedPrice: number;
  label?: string;
  priceTitle?: string;
  variant?: "footer" | "summary" | "card";
  className?: string;
};

export function DiscountPriceDisplay({
  fullPrice,
  discountedPrice,
  label,
  priceTitle = "قیمت کارشناسی",
  variant = "footer",
  className = "",
}: DiscountPriceDisplayProps) {
  const discountAmount = Math.max(0, fullPrice - discountedPrice);
  const showDiscount = discountAmount > 0 && fullPrice > discountedPrice;

  if (variant === "card") {
    return (
      <div className={`rounded-b-3xl bg-gradient-to-b from-[#F8FAFF] to-[#EEF2FD] px-4 py-2 ${className}`}>
        <div dir="rtl">
          <div className="flex items-end justify-between gap-3">
            <span className="shrink-0 pb-0.5 text-sm font-medium text-[#101117]">قابل پرداخت</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[22px] font-black leading-none text-[#101117]">
                {discountedPrice.toLocaleString("fa-IR")}
              </span>
              <span className="text-sm font-bold text-[#101117]">تومان</span>
            </div>
          </div>
          {priceTitle ? (
            <p className="mt-1 text-xs font-medium text-[#3456bb]">{priceTitle}</p>
          ) : null}
          {showDiscount ? (
            <p className="mt-1 text-xs text-[#8A8A8A]">
              <span className="line-through">{fullPrice.toLocaleString("fa-IR")}</span>
              <span className="mr-2">قبل از {formatDiscountBadge(discountAmount)}</span>
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  if (variant === "summary") {
    return (
      <div className={`flex flex-col items-end gap-1 ${className}`}>
        {label ? (
          <span className="text-sm font-medium text-[#101117]">{label}</span>
        ) : null}
        <div className="flex items-baseline gap-1">
          <span className="text-base font-black text-[#101117]">
            {discountedPrice.toLocaleString("fa-IR")}
          </span>
          <span className="text-xs font-medium text-[#55565A]">تومان</span>
        </div>
        {showDiscount && (
          <span className="text-[11px] text-[#8A8A8A]">
            <span className="line-through">{fullPrice.toLocaleString("fa-IR")}</span>
            <span className="mr-1">{formatDiscountBadge(discountAmount)}</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-end gap-0.5 ${className}`}>
      {label ? (
        <span className="text-sm font-medium text-[#101117]">{label}</span>
      ) : null}
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-black text-[#101117]">
          {discountedPrice.toLocaleString("fa-IR")}
        </span>
        <span className="text-xs font-medium text-[#55565A]">تومان</span>
      </div>
      {showDiscount && (
        <span className="text-[11px] text-[#8A8A8A]">
          <span className="line-through">{fullPrice.toLocaleString("fa-IR")}</span>
          <span className="mr-1">{formatDiscountBadge(discountAmount)}</span>
        </span>
      )}
    </div>
  );
}

export function StoredInspectionPriceDisplay({
  variant = "footer",
  className = "",
}: {
  variant?: "footer" | "summary";
  className?: string;
}) {
  const [prices, setPrices] = useState(readStoredInspectionPrices());

  useEffect(() => {
    setPrices(readStoredInspectionPrices());
  }, []);

  if (!prices.discountedPrice && !prices.fullPrice) return null;

  const fullPrice = prices.fullPrice || prices.discountedPrice;
  const discountedPrice = prices.discountedPrice || prices.fullPrice;

  return (
    <DiscountPriceDisplay
      fullPrice={fullPrice}
      discountedPrice={discountedPrice}
      label={prices.method || undefined}
      variant={variant}
      className={className}
    />
  );
}
