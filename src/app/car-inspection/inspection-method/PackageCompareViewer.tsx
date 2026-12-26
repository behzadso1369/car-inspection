"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
// import { InspectionProofVideo } from "../components/FunnelUx";

function useIsDesktop(breakpoint = 1024) {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [breakpoint]);

  return isDesktop;
}

function CompareBody() {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-base font-bold text-[#101117]">اقتصادی</h3>
        <p className="mt-1.5 text-sm leading-7 text-[#55565A]">
          بررسی کامل رنگ و بدنه و شاسی و سرستون و زیر ماشین
        </p>
        {/* <div className="mt-3">
          <InspectionProofVideo
            title="کارشناسی اقتصادی روی ماشین"
            caption="پخش دستی، بدون صدای خودکار."
          />
        </div> */}
      </section>
      <section>
        <h3 className="text-base font-bold text-[#101117]">استاندارد</h3>
        <p className="mt-1.5 text-sm leading-7 text-[#55565A]">
          بررسی کامل رنگ و بدنه و شاسی و سرستون و زیر ماشین، به‌علاوه تست فنی و دیاگ
        </p>
        {/* <div className="mt-3">
          <InspectionProofVideo
            title="کارشناسی استاندارد روی ماشین"
            caption="پخش دستی، بدون صدای خودکار."
          />
        </div> */}
      </section>
    </div>
  );
}

export function PackageCompareViewer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isDesktop = useIsDesktop();
  if (isDesktop === null) return null;

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="flex max-h-[85vh] w-full max-w-2xl flex-col gap-0 overflow-hidden rounded-3xl border-[#E8EAF0] bg-white p-0 font-IranSans [&>button]:left-4 [&>button]:right-auto"
          dir="rtl"
        >
          <DialogHeader className="shrink-0 border-b border-[#EEF0F4] bg-[linear-gradient(180deg,#F7F9FF_0%,#FFFFFF_100%)] px-6 py-5 text-right">
            <DialogTitle className="text-lg font-bold text-[#101117]">
              فرق اقتصادی و استاندارد روی ماشین
            </DialogTitle>
            <DialogDescription className="text-xs leading-6 text-[#55565A] lg:text-sm">
              هر روش را با ویدیوی خودش ببینید، بعد انتخاب کنید.
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            <CompareBody />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="flex max-h-[88vh] flex-col gap-0 overflow-hidden rounded-t-3xl border-[#E8EAF0] bg-white p-0 font-IranSans [&>button]:top-4 [&>button]:left-4 [&>button]:right-auto"
        dir="rtl"
      >
        <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-[#D8DCE6]" />
        <SheetHeader className="shrink-0 border-b border-[#EEF0F4] px-4 pb-4 pt-3 text-right">
          <SheetTitle className="text-base font-bold text-[#101117]">
            فرق اقتصادی و استاندارد روی ماشین
          </SheetTitle>
          <SheetDescription className="text-xs leading-6 text-[#55565A]">
            هر روش را با ویدیوی خودش ببینید، بعد انتخاب کنید.
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <CompareBody />
        </div>
      </SheetContent>
    </Sheet>
  );
}
