"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import InWorkShop from "./InWorkShop";
import InLocation from "./InLocation";
import instance from "@/helper/interceptor";
import { ApiHelper } from "@/helper/api-request";
import { useRouter } from "next/navigation";
import { StoredInspectionPriceDisplay } from "../components/DiscountPriceDisplay";
import { toast } from "sonner";
import { FlowStepFooter } from "@/components/flow/FlowStepFooter";
import { FunnelSupportLinks } from "../components/FunnelUx";
import { readStoredAddressId } from "@/helper/create-user-address";

/** Id=1 در API: «اعزام کارشناس به محل انتخابی شما» — کارشناسی در محل */
const ON_SITE_LOCATION_TYPE_ID = 1;

interface LocationType {
  Id: number;
  Name: string;
  LocationTypeDescription?: string;
}

function isOnSiteTab(locationTypeId: string | number) {
  return Number(locationTypeId) === ON_SITE_LOCATION_TYPE_ID;
}

export default function ClientWrapper() {
  const [locations, setLocations] = useState<LocationType[]>([]);
  const [loading, setLoading] = useState(false);
  const [defaultTab, setDefaultTab] = useState<string>("");
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [carName, setCarName] = useState("");
  const router = useRouter();

  const isOnSite = isOnSiteTab(defaultTab);

  useEffect(() => {
    router.prefetch("./inspection-time");
  }, [router]);

  const moveToCarInspectionTime = () => {
    if (isOnSite && !selectedAddressId) {
      toast("Error", { description: "لطفاً آدرس محل کارشناسی را انتخاب کنید" });
      return;
    }

    setLoading(true);
    const params: Record<string, unknown> = {
      isBack: false,
      orderId: Number(localStorage.getItem("OrderId")),
      carInspectionLocationTypeId: Number(defaultTab),
    };

    if (isOnSite && selectedAddressId) {
      params.addressId = selectedAddressId;
      params.AddressId = selectedAddressId;
    }

    instance
      .post(ApiHelper.get("MovePrivateOrder"), params)
      .then((res: unknown) => {
        setLoading(false);
        if (res) {
          if (isOnSite) {
            localStorage.setItem("IsOnSite", "true");
            localStorage.setItem("AddressId", String(selectedAddressId));
          } else {
            localStorage.removeItem("IsOnSite");
            localStorage.removeItem("AddressId");
          }
          router.push("./inspection-time");
        }
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    instance.get(ApiHelper.get("GetCarInspectionLocationData")).then((res: any) => {
      const list = res?.CarInspectionLocationPage ?? [];
      setLocations(list);
      if (list.length > 0) {
        const onSite = list.find((item: LocationType) => isOnSiteTab(item.Id));
        setDefaultTab(String((onSite ?? list[0]).Id));
      }
    });
  }, []);

  useEffect(() => {
    setCarName(localStorage.getItem("CarGroupName") || "");
  }, []);

  useEffect(() => {
    const id = readStoredAddressId();
    if (id) {
      setSelectedAddressId(id);
    } else {
      localStorage.removeItem("AddressId");
    }
  }, []);

  return (
    <div className="bg-white font-IranSans lg:px-4 lg:py-4 overflow-x-hidden max-w-full pb-[calc(7rem+var(--keyboard-inset,0px))] lg:pb-0">
      <div className="px-4">
        <div className="my-2 rounded-3xl bg-white px-4 py-2">
          <div className="flex items-center">
            <div className="relative ml-3 aspect-[2] h-8 w-16">
              <Image src="/step4.png" alt="step4.png" fill sizes="64px" quality={70} className="object-fill" />
            </div>
            <div>
              <h3 className="text-base font-medium text-black">۴. محل کارشناسی</h3>
              <h4 className="text-sm font-light text-[#55565A]">پیش‌فرض: کارشناس به محل شما می‌آید</h4>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center px-4">
        <Image src="/sample-car.png" width={74} height={74} alt="کارشناسی خودرو" />
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="shrink-0 text-lg font-bold text-[#101117]">خودرو</span>
          <span className="h-px min-w-4 flex-1 border-t border-dashed border-[#D1D5DB]" aria-hidden />
          <span className="max-w-[55%] truncate text-lg font-bold text-[#416CEA]">{carName}</span>
        </div>
      </div>

      <div className="overflow-x-hidden">
        <Tabs
          value={defaultTab}
          onValueChange={setDefaultTab}
          className="w-full bg-white px-2 py-2 font-IranSans lg:px-4"
          dir="rtl"
        >
          <TabsList className="!h-auto w-full items-stretch gap-1 bg-transparent p-0">
            {locations.map((item) => (
              <TabsTrigger
                key={item.Id}
                className="!mx-0 !h-auto flex-1 flex-col whitespace-normal rounded-none !px-2 py-2 text-[#404040] data-[state=active]:!border-b data-[state=active]:border-b-[#416CEA] data-[state=active]:shadow-none"
                value={String(item.Id)}
              >
                <span className="text-sm font-bold leading-5">{item.Name}</span>
                <span className="mt-1 text-[11px] font-normal leading-5 text-[#55565A]">
                  {isOnSiteTab(item.Id)
                    ? "اعزام کارشناس نهایتا تا یک ساعت به محل یا مکان دقیق شما"
                    : "اگر نزدیک نمایندگی هستید یا تمایل دارید ماشین را به مرکز ببرید"}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {locations.map((item) => (
            <TabsContent key={item.Id} value={String(item.Id)}>
              {isOnSiteTab(item.Id) ? (
                <InLocation
                  selectedAddressId={selectedAddressId}
                  onSelectAddress={setSelectedAddressId}
                  locationTypeDescription={item.LocationTypeDescription}
                />
              ) : (
                <InWorkShop LocationTypeDescription={item.LocationTypeDescription} />
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <div className="px-4">
        <FunnelSupportLinks
          context="انتخاب محل کارشناسی"
          prompt="اگر منطقه پوشش ندارد، با پشتیبانی هماهنگ کنیم"
        />
      </div>

      <FlowStepFooter className="justify-between">
        <Button
          disabled={loading || (isOnSite && !selectedAddressId)}
          onClick={moveToCarInspectionTime}
          type="submit"
          className="bg-[#416CEA] text-white rounded-3xl py-6 px-12"
        >
          {loading ? "لطفا منتظر بمانید..." : "تایید محل کارشناسی"}
        </Button>
        <StoredInspectionPriceDisplay />
      </FlowStepFooter>
    </div>
  );
}
