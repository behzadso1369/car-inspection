"use client";

import { Sparkles } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { DiscountPriceDisplay } from "../components/DiscountPriceDisplay";
import { getInspectionPrices } from "../lib/pricing";

export { getInspectionPrices } from "../lib/pricing";

function fitPillTextClass(name: string) {
  const length = name.trim().length;
  if (length > 18) return "text-[11px] leading-4";
  if (length > 14) return "text-xs leading-4";
  return "text-[13px] leading-4";
}

function FeaturePill({
  name,
  isIncluded,
}: {
  name: string;
  isIncluded: boolean;
}) {
  return (
    <span
      className={`flex h-full w-full min-w-0 items-center justify-center rounded-full px-1.5 py-1.5 ${fitPillTextClass(name)} ${
        isIncluded
          ? "border border-[#DDE6FF] bg-gradient-to-b from-[#F8FAFF] to-[#EEF2FD] font-bold text-[#101117] shadow-[0_2px_8px_rgba(65,108,234,0.06)]"
          : "border border-dashed border-[#D1D5DB] bg-[#F3F4F6] font-normal text-[#9CA3AF] opacity-55 line-through decoration-[#9CA3AF]/70"
      }`}
      aria-disabled={!isIncluded}
    >
      <span className="whitespace-nowrap text-center">{name}</span>
    </span>
  );
}

function DiscountRibbon() {
  return (
    <div className="pointer-events-none absolute top-0 left-4 z-20">
      <div
        className="relative flex h-[56px] w-[40px] flex-col items-center justify-center bg-gradient-to-b from-[#FFB020] via-[#FF8A3D] to-[#FF5E62] pb-2 text-[11px] font-extrabold leading-[1.35] tracking-tight text-white shadow-[0_6px_18px_rgba(255,94,98,0.45)]"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)" }}
      >
        <span className="drop-shadow-sm text-center">جشنواره</span>
      </div>
    </div>
  );
}

function RecommendedBadge() {
  return (
    <div className="pointer-events-none absolute -top-3.5 right-4 z-20">
      <div className="relative flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#3456bb] via-[#416CEA] to-[#5B7FFF] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[0_8px_20px_rgba(65,108,234,0.42)] ring-2 ring-white">
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_35%,rgba(255,255,255,0.28)_50%,transparent_65%)]" />
        <Sparkles className="relative size-3.5 shrink-0 text-[#EAF0FF]" strokeWidth={2.5} />
        <span className="relative whitespace-nowrap">مناسب خریدار</span>
      </div>
    </div>
  );
}

export default function InspectionMethodCard({
  inspectionType,
  data,
  selected,
  onSelect,
  isFirst = false,
  allFeatures = [],
}: any) {
  const isSelected = selected === inspectionType;
  const includedFeatures = Array.isArray(data.Features) ? data.Features : [];
  const includedFeatureKeys = new Set(
    includedFeatures.map((feature: any) =>
      feature.Id != null ? `id:${feature.Id}` : `name:${feature.Name}`,
    ),
  );
  // تست فنی و تست دیاگ همیشه ته لیست (استاندارد پررنگ، اقتصادی کم‌رنگ)
  const normalizeFeatureName = (name: string) =>
    name.replace(/\s+/g, " ").trim();

  const isTechnicalTest = (feature: any) =>
    normalizeFeatureName(String(feature.Name || "")).includes("تست فنی");
  const isDiagTest = (feature: any) =>
    normalizeFeatureName(String(feature.Name || "")).includes("دیاگ");
  const isTrailing = (feature: any) =>
    isTechnicalTest(feature) || isDiagTest(feature);

  const baseFeatures = allFeatures.filter((feature: any) => !isTrailing(feature));
  const trailingFeatures = [
    allFeatures.find((feature: any) => isTechnicalTest(feature)),
    allFeatures.find((feature: any) => isDiagTest(feature)),
  ].filter(Boolean) as any[];
  const bonusChips = ["قیمت گذاری دقیق", "گزارش کامل", "پرداخت قسطی"];
  const renderFeaturePill = (item: any) => {
    const featureKey =
      item.Id != null ? `id:${item.Id}` : `name:${item.Name}`;

    return (
      <div key={featureKey} className="pointer-events-none min-w-0 w-full">
        <FeaturePill
          name={item.Name}
          isIncluded={includedFeatureKeys.has(featureKey)}
        />
      </div>
    );
  };

  return (
    <div className={`relative overflow-visible ${isFirst ? "mt-6" : "mt-1.5"}`}>
      {/* <DiscountRibbon /> */}
      {isFirst && <RecommendedBadge />}

      <div
        onClick={() => onSelect(inspectionType)}
        className={`cursor-pointer overflow-hidden rounded-3xl border bg-white transition-all duration-200 ${
          isSelected
            ? "border-2 border-[#416CEA] shadow-[0_10px_28px_rgba(65,108,234,0.18)]"
            : "border-[#DFDFDF] shadow-[0_6px_20px_rgba(16,17,23,0.05)] hover:shadow-[0_8px_24px_rgba(65,108,234,0.1)]"
        } ${isFirst ? "ring-1 ring-[#416CEA]/10" : ""}`}
        dir="rtl"
      >
        <div className={`border-b border-[#E8ECF4] bg-white px-3 pb-2 ${isFirst ? "pt-6" : "pt-3"}`}>
          <div className="mb-1.5 flex items-center gap-2 text-[#101117]">
            <RadioGroupItem value={String(data.Id)} id={String(data.Id)} />
            <Label className="!text-base font-bold" htmlFor={String(data.Id)}>
              {data.InspectionTypeName}
            </Label>
            {isSelected ? (
              <span className="mr-auto rounded-full bg-[#416CEA] px-2 py-0.5 text-[11px] font-bold text-white">
                انتخاب شد
              </span>
            ) : null}
          </div>
          <div className="mt-6 mb-2 grid grid-cols-3 gap-x-1.5 gap-y-3.5">
            {baseFeatures.map(renderFeaturePill)}
            {bonusChips.map((chip) => (
              <div key={chip} className="pointer-events-none min-w-0 w-full">
                <FeaturePill name={chip} isIncluded />
              </div>
            ))}
            {trailingFeatures.map(renderFeaturePill)}
          </div>
        </div>

        <DiscountPriceDisplay
          {...getInspectionPrices(data)}
          variant="card"
          priceTitle=""
        />
      </div>
    </div>
  );
}
