"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import { ApiHelper } from "@/helper/api-request";
import instance from "@/helper/interceptor";
import { DiscountPriceDisplay } from "../components/DiscountPriceDisplay";
// import { WalletGiftBanner } from "../components/WalletGiftBanner";
import {
  getInspectionPrices,
  persistDefaultDiscountAmount,
  persistInspectionPrices,
  resolveDiscountAmount,
} from "../lib/pricing";
import { FlowStepFooter } from "@/components/flow/FlowStepFooter";
import { FunnelSupportLinks } from "../components/FunnelUx";
import InspectionMethodCard from "./inspection-method-card";
// import { PackageCompareViewer } from "./PackageCompareViewer";
// import { Play } from "lucide-react";

function rememberSelection(list: any[], preferredId?: string | null) {
  const match = list.find((item) => String(item.Id) === String(preferredId || ""));
  return String((match ?? list[0]).Id);
}

interface ClientWrapperProps {
  initialData: any;
}

export default function ClientWrapper({ initialData }: ClientWrapperProps) {
  // const [compareOpen, setCompareOpen] = useState(false);
  const [carName, setCarName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [carInspectionType, setCarInspectionType] = useState<any[]>(initialData?.CarInspectionPage || []);
  const [selected, setSelected] = useState("");
  const allFeatures = useMemo(() => {
    // ترتیب پکیج اول (استاندارد / پیشنهادی) مبناست؛ بقیه فقط آیتم تازه اضافه می‌کنند
    const ordered: any[] = [];
    const seen = new Set<string>();

    const pushFeatures = (list: any[]) => {
      for (const feature of list) {
        const key =
          feature.Id != null ? `id:${feature.Id}` : `name:${feature.Name}`;
        if (seen.has(key)) continue;
        seen.add(key);
        ordered.push(feature);
      }
    };

    const preferred = carInspectionType[0];
    if (Array.isArray(preferred?.Features)) {
      pushFeatures(preferred.Features);
    }
    for (const item of carInspectionType.slice(1)) {
      if (Array.isArray(item?.Features)) {
        pushFeatures(item.Features);
      }
    }

    return ordered;
  }, [carInspectionType]);

  // Fetch data from API using instance
  const GetCarInspectionData = () => {
    const carGroupId = typeof window !== 'undefined' ? localStorage.getItem("CarGroupId") : null;
    if (!carGroupId) return;
    
    instance.get(ApiHelper.get("GetCarInspectionData") + "?CarGroupId=" + carGroupId)
      .then((res: any) => {
        persistDefaultDiscountAmount(resolveDiscountAmount(res));
        const list = res?.CarInspectionPage || [];
        setCarInspectionType(list);
        if (list.length > 0) {
          const saved = localStorage.getItem("CarInspectionId");
          setSelected(rememberSelection(list, saved));
        }
      })
      .catch((err: any) => {
        console.error("Error fetching car inspection data:", err);
      });
  };

  useEffect(() => {
    // اگر initialData خالی بود، از API fetch کن
    if (!initialData?.CarInspectionPage || initialData.CarInspectionPage.length === 0) {
      GetCarInspectionData();
    } else {
      persistDefaultDiscountAmount(resolveDiscountAmount(initialData));
      setCarInspectionType(initialData.CarInspectionPage);
      const saved = localStorage.getItem("CarInspectionId");
      setSelected(rememberSelection(initialData.CarInspectionPage, saved));
    }
  }, [initialData]);

  useEffect(() => {
    setCarName(localStorage.getItem("CarGroupName") || "");
  }, []);

  useEffect(() => {
    router.prefetch('./inspection-location');
    router.prefetch('./insert-information');
  }, [router]);

  useEffect(() => {
    const selectedItem = carInspectionType.find((item: any) => String(item.Id) === selected);
    if (!selectedItem) return;
    const { fullPrice, discountedPrice } = getInspectionPrices(selectedItem);
    persistInspectionPrices(fullPrice, discountedPrice, selectedItem.InspectionTypeName ?? "");
    if (selectedItem.InspectionTypeId) {
      localStorage.setItem("CarInspectionTypeId", String(selectedItem.InspectionTypeId));
    }
    localStorage.setItem("CarInspectionId", String(selectedItem.Id));
  }, [selected, carInspectionType]);
  const moveToInspectionLocation = () => {
    setLoading(true);
    instance.post(ApiHelper.get("MoveOrder"), {
      "isBack": false,
      "orderId": localStorage.getItem("OrderId"),
      "carInspectionTypeId": carInspectionType.filter((item: any) => item.Id == selected)[0].InspectionTypeId,
      "carInspectionId": carInspectionType.filter((item: any) => item.Id == selected)[0].Id,
    }).then((res: any) => {
      if (res) {
        const typeId = carInspectionType.filter((item: any) => item.Id == selected)[0].InspectionTypeId;
        localStorage.setItem("CarInspectionTypeId", String(typeId));
        setLoading(false);
        router.push("./inspection-location");
      }
    }).catch((err: any) => {
      setLoading(false);
      console.log(err);
    });
  }

  const moveToInsertInformation = () => {
    setLoading(true);
    instance.post(ApiHelper.get("MoveOrder"), {
      "isBack": false,
      "orderId": localStorage.getItem("OrderId"),
      "carInspectionTypeId": carInspectionType.filter((item: any) => item.Id == selected)[0].InspectionTypeId,
      "carInspectionId": carInspectionType.filter((item: any) => item.Id == selected)[0].Id,
    }).then((res: any) => {
      setLoading(false);
      const selectedItem = carInspectionType.filter((item: any) => item.Id == selected)[0];
      localStorage.setItem("CarInspectionTypeId", String(selectedItem.InspectionTypeId));
      const { fullPrice, discountedPrice } = getInspectionPrices(selectedItem);
      persistInspectionPrices(fullPrice, discountedPrice, selectedItem?.InspectionTypeName ?? "");
      if (!localStorage.getItem("userId")) {
        router.push("./insert-information");
        
      } else {
        // moveToInspectionLocation();
        router.push("./inspection-location");
      }
    }).catch((err: any) => {
      setLoading(false);
      console.log(err);
    });
  };

  // const selectedInspection = carInspectionType.find(
  //   (item: any) => String(item.Id) === selected
  // );
  // const carGroupId =
  //   typeof window !== "undefined" ? Number(localStorage.getItem("CarGroupId") || 0) : 0;

  return (
    <div className="bg-white font-IranSans lg:px-4 lg:py-4 ">
      <div className="px-4">
        <div className="my-1 rounded-3xl bg-white px-4 py-2">
          <div className="flex items-center">
            <div className="relative ml-3 aspect-[2] h-8 w-16">
              <Image src="/step2.png" alt="step2.png" fill sizes="64px" quality={70} className="object-fill" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-medium text-black">۲. روش کارشناسی</h3>
              <h4 className="text-sm font-light text-[#55565A]">مرحله بعدی: وارد کردن اطلاعات</h4>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <span className="shrink-0 text-base font-bold text-[#101117]">خودروی انتخاب شده</span>
            <span className="h-px min-w-4 flex-1 border-t border-dashed border-[#D1D5DB]" aria-hidden />
            <span className="max-w-[55%] truncate text-lg font-bold text-[#416CEA]">{carName}</span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom)+var(--keyboard-inset,0px))] lg:pb-8">
        {/* <button
          type="button"
          onClick={() => setCompareOpen(true)}
          className="mb-1 flex w-full items-center gap-2.5 rounded-2xl border border-[#416CEA]/30 bg-[#EEF2FD] px-3 py-2 text-right shadow-[0_6px_16px_rgba(65,108,234,0.12)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#416CEA] text-white shadow-[0_6px_14px_rgba(65,108,234,0.35)]">
            <Play className="size-3.5 fill-white" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold leading-5 text-[#101117]">
              فرق اقتصادی و استاندارد را ببین
            </span>
            <span className="block text-[11px] leading-4 text-[#3456bb]">
              ویدیوی هر دو روش، قبل از انتخاب پکیج
            </span>
          </span>
        </button>
        <PackageCompareViewer open={compareOpen} onOpenChange={setCompareOpen} /> */}
        {/* <div className="mb-4">
          <WalletGiftBanner
            carGroupId={carGroupId || null}
            carInspectionTypeId={selectedInspection?.InspectionTypeId ?? null}
          />
        </div> */}
        <RadioGroup value={selected} onValueChange={setSelected}>
          {carInspectionType?.map((item: any, index: number) => (
            <InspectionMethodCard
              key={item.Id}
              selected={selected}
              onSelect={setSelected}
              inspectionType={String(item.Id)}
              data={item}
              isFirst={index === 0}
              allFeatures={allFeatures}
            />
          ))}
        </RadioGroup>
        <FunnelSupportLinks
          context={`پکیج: ${
            carInspectionType.find((item: any) => String(item.Id) === selected)
              ?.InspectionTypeName || "انتخاب نشده"
          }`}
          prompt="بعداً رزرو می‌کنم؛ مشاوره تلفنی با همین پکیج"
        />
      </div>

      <FlowStepFooter className="justify-between !py-3">
        <Button
          disabled={loading}
          className="h-14 min-w-[58%] rounded-full bg-[#416CEA] px-8 text-base font-bold text-white shadow-[0_10px_24px_rgba(65,108,234,0.35)] hover:bg-[#3459d4]"
          onClick={moveToInsertInformation}
        >
          {
            loading ? "لطفا منتظر بمانید..." : "تایید و ادامه"
          }
        </Button>
        <DiscountPriceDisplay
          {...getInspectionPrices(
            carInspectionType.filter((item: any) => item.Id == selected)[0] ?? {
              OurPrice: 0,
            }
          )}
          label={
            carInspectionType.filter((item: any) => item.Id == selected)[0]
              ?.InspectionTypeName
          }
        />
      </FlowStepFooter>
    </div>
  );
}

