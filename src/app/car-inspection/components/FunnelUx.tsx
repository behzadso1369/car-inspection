"use client";

import { COMPANY } from "@/lib/seo";

const TEL_HREF = `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;

export function trackFunnelEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined") return;
  const w = window as Window & {
    dataLayer?: Record<string, unknown>[];
    clarity?: (command: string, eventName: string) => void;
  };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: name, ...params });
  if (typeof w.clarity === "function") {
    try {
      w.clarity("event", name);
    } catch {
      /* clarity optional */
    }
  }
}

function fitChipTextClass(label: string, compact: boolean) {
  const length = label.trim().length;
  if (compact) {
    if (length > 18) return "text-[9px] leading-3.5";
    if (length > 14) return "text-[10px] leading-4";
    return "text-[11px] leading-4";
  }
  if (length > 18) return "text-[11px] leading-4";
  return "text-xs leading-4";
}

export function FunnelTrustChips({
  className = "",
  chips = ["+۵۷۰۰ کارشناسی", "گزارش کامل", "ضمانت کارماچک"],
  compact = false,
}: {
  className?: string;
  chips?: string[];
  compact?: boolean;
}) {
  return (
    <ul
      className={`${
        compact
          ? "grid grid-cols-3 gap-1"
          : "flex flex-wrap gap-1.5"
      } ${className}`}
    >
      {chips.map((chip) => (
        <li
          key={chip}
          className={`min-w-0 rounded-full bg-[#EEF2FD] text-center font-bold text-[#101117] ${
            compact ? "px-1.5 py-1" : "px-2.5 py-1"
          } ${fitChipTextClass(chip, compact)}`}
        >
          <span className="block whitespace-nowrap">{chip}</span>
        </li>
      ))}
    </ul>
  );
}

export function FunnelSupportLinks({
  context,
  prompt = "هماهنگی تلفنی، بدون ثبت‌نام اضافه",
}: {
  context: string;
  prompt?: string;
}) {
  return (
    <div className="mt-3 text-center">
      <p className="text-xs leading-6 text-[#55565A]">{prompt}</p>
      <div className="mt-1.5 flex justify-end">
        <a
          href={TEL_HREF}
          onClick={() => trackFunnelEvent("funnel_call_click", { context })}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#416CEA]/30 bg-white px-3 text-xs font-bold text-[#416CEA]"
        >
          <span>تماس</span>
          <span dir="ltr" className="text-left tabular-nums">
            {COMPANY.phoneDisplay}
          </span>
        </a>
      </div>
    </div>
  );
}

type ProofVideoProps = {
  title: string;
  caption: string;
  /** خالی بماند تا فایل ویدیو برسد. */
  src?: string;
  poster?: string;
};

export function InspectionProofVideo({
  title,
  caption,
  src,
  poster,
}: ProofVideoProps) {
  const hasVideo = Boolean(src);

  return (
    <figure className="overflow-hidden rounded-2xl border border-[#E8ECF4] bg-[#F8FAFF]">
      <div className="relative h-[220px] max-h-[220px] bg-[#E7EEF8]">
        {hasVideo ? (
          <video
            className="h-full w-full object-cover"
            preload="metadata"
            poster={poster}
            playsInline
            controls
            src={src}
            onPlay={() => trackFunnelEvent("video_play_start", { title })}
            onTimeUpdate={(event) => {
              const video = event.currentTarget;
              if (!video.duration) return;
              const ratio = video.currentTime / video.duration;
              const marks = [0.25, 0.5, 1];
              for (const mark of marks) {
                const key = `video-mark-${mark}`;
                if (ratio + 0.01 >= mark && video.dataset[key] !== "1") {
                  video.dataset[key] = "1";
                  trackFunnelEvent(`video_complete_${Math.round(mark * 100)}`, {
                    title,
                  });
                }
              }
            }}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            <span
              aria-hidden
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-lg text-[#416CEA] shadow-sm"
            >
              ▶
            </span>
            <p className="text-sm font-bold text-[#101117]">{title}</p>
            <p className="text-xs text-[#6B6C70]">جای ویدیو خالی است</p>
          </div>
        )}
      </div>
      <figcaption className="px-3 py-2 text-xs leading-6 text-[#55565A]">
        {caption}
      </figcaption>
    </figure>
  );
}
