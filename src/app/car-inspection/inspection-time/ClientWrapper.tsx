"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import instance from "@/helper/interceptor";
import { ApiHelper } from "@/helper/api-request";
import InspectionDateTypeCar from "./inspectionDateTypeCar";
import { RadioGroup } from "@/components/ui/radio-group";
import InspectionTimeCard from "./inspectionTimeCard";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { CalendarRemove01Icon } from "hugeicons-react";
import { FlowStepFooter } from "@/components/flow/FlowStepFooter";
import { StoredInspectionPriceDisplay } from "../components/DiscountPriceDisplay";
import { FunnelSupportLinks } from "../components/FunnelUx";

type InspectionHour = {
  Id: string | number;
  IsDisabled?: boolean;
};

type InspectionDay = {
  Id: string;
  Hours?: InspectionHour[];
};

function hasAvailableHours(day: { Hours?: InspectionHour[] }) {
  return day?.Hours?.some((hour) => !hour.IsDisabled) ?? false;
}

function findFirstDayWithHours(days: InspectionDay[]) {
  return days.find((day) => hasAvailableHours(day));
}

function getFirstEnabledHour(day: { Hours?: InspectionHour[] }) {
  return day?.Hours?.find((hour) => !hour.IsDisabled);
}

export default function ClientWrapper() {
  const [selected, setSelected] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [carInspectionDateType, setCarInspectionDateType] = useState<any>([]);
  const [carInspectionDateTime, setCarInspectionDateTime] = useState<any>([]);
  const router = useRouter();
  const [defaultTab, setDefaultTab] = useState<string>("");
   const [loading, setLoading] = useState(false);

  useEffect(() => {
    router.prefetch('./final-confirm');
  }, [router]);

  const moveToFinalConfirm = () => {
    const chosenType = carInspectionDateType?.find((item: any) => String(item.Id) === String(selected));
    const urgent = Boolean(chosenType?.MaxMinutes);
    if (!selected || (!urgent && !selectedTime)) {
      return;
    }
    const day = carInspectionDateTime?.find((item: any) => item.Id == defaultTab);
    const hour = day?.Hours?.find((item: any) => String(item.Id) === String(selectedTime));
    const scheduleLabel = urgent
      ? (chosenType?.Name || "زودترین اعزام")
      : `${day?.Title || ""} ${hour?.Display || ""}`.trim();
    if (scheduleLabel) {
      localStorage.setItem("inspectionScheduleLabel", scheduleLabel);
    }
    setLoading(true);
    const params: any = {
      "isBack": false,
      "orderId": Number(localStorage.getItem("OrderId")),
      "carInspectionDateTypeId": Number(selected)
    };

    if (!carInspectionDateType?.filter((item: any) => item.Id == selected)?.[0]?.MaxMinutes) {
      params["scheduledDate"] = carInspectionDateTime?.filter((item: any) => item.Id == defaultTab)?.[0]?.Hours.filter((item: any) => item.Id == selectedTime)[0].Time;
      params["scheduledTime"] = carInspectionDateTime?.filter((item: any) => item.Id == defaultTab)?.[0]?.Hours.filter((item: any) => item.Id == selectedTime)[0].Display;
    }

    instance.post(ApiHelper.get("MovePrivateOrder"), params)
      .then((res: any) => {
        setLoading(false);
        if (res) {
             if(res?.isEndFlow) {
        
           router.push(res?.paymentUrl);
      }else {
     router.push("./final-confirm");
      }
     
        }
      }).catch((err: any) => {
        setLoading(false);
        console.log(err);
      });
  };

  const GetCarInspectionDateTime = () => {
    instance.get(ApiHelper.get("GetCarInspectionDateAndTime"))
      .then((res: any) => {
        setCarInspectionDateTime(res);
        if (res?.length > 0) {
          const dayWithHours = findFirstDayWithHours(res) ?? res[0];
          setDefaultTab(dayWithHours.Id);
          const firstEnabled = getFirstEnabledHour(dayWithHours);
          setSelectedTime(firstEnabled ? String(firstEnabled.Id) : "");
        }
      }).catch((err: any) => {
        console.log(err);
      });
  };

  const handleTabChange = (tabId: string) => {
    const selectedDay = carInspectionDateTime.find((item: any) => item.Id == tabId);
    setDefaultTab(tabId);
    const firstEnabled = getFirstEnabledHour(selectedDay);
    setSelectedTime(firstEnabled ? String(firstEnabled.Id) : "");
  };

  const GetCarInspectionDateType = () => {
    instance.get(ApiHelper.get("GetCarInspectionDateType"))
      .then((res: any) => {
        setCarInspectionDateType(res?.CarInspectionDateTypes);
        if (res?.CarInspectionDateTypes?.length > 0) {
          setSelected(String(res?.CarInspectionDateTypes?.[0]?.Id));
        }
      }).catch((err: any) => {
        console.log(err);
      });
  };

  useEffect(() => {
    GetCarInspectionDateType();
  }, []);

  // بررسی اینکه آیا نوع انتخاب شده کارشناسی فوری است (دارای MaxMinutes)
  const selectedType = carInspectionDateType?.find((item: any) => String(item.Id) === String(selected));
  // اگر MaxMinutes در object وجود داشته باشد و مقدار truthy داشته باشد، یعنی کارشناسی فوری است
  // بررسی می‌کنیم که MaxMinutes وجود داشته باشد و نه null، undefined، یا empty string باشد
  const hasMaxMinutes = selectedType && 
    selectedType.hasOwnProperty('MaxMinutes') && 
    selectedType.MaxMinutes !== null && 
    selectedType.MaxMinutes !== undefined && 
    selectedType.MaxMinutes !== "" &&
    (typeof selectedType.MaxMinutes === 'number' ? selectedType.MaxMinutes >= 0 : true);
  const shouldShowTimeTabs = selected && !hasMaxMinutes;

  // فراخوانی GetCarInspectionDateTime فقط زمانی که نوع انتخاب شده کارشناسی عادی باشد
  useEffect(() => {
    if (selected && !hasMaxMinutes && carInspectionDateTime.length === 0) {
      GetCarInspectionDateTime();
    }
  }, [selected, hasMaxMinutes]);

  return (
    <div className="bg-white font-IranSans lg:relative">
      <div className="px-4">
        <div className="bg-white px-4 py-6 rounded-3xl my-6">
          <div className="flex">
             <div className="aspect-[2] relative w-16 h-8 ml-4">
                          <Image src="/step5.png" alt="step5.png" fill sizes="64px" quality={70} className="object-fill" />
                        </div>
            <div>
              <h3 className="text-base text-black my-2 font-medium">۵. زمان کارشناسی</h3>
              <h4 className="text-[#55565A] font-light text-sm">زودترین زمان آزاد از قبل انتخاب می‌شود</h4>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4">
        <RadioGroup value={selected} onValueChange={setSelected}>
          {carInspectionDateType.map((item: any) => (
            <InspectionDateTypeCar
              key={item.Id}
              selected={selected}
              onSelect={setSelected}
              inspectionType={String(item.Id)}
              data={item}
            />
          ))}
        </RadioGroup>
      </div>

      {shouldShowTimeTabs && (
        <>
        <p className="px-4 pt-2 text-sm text-[#3456bb]">میانگین اعزام حدود ۱ ساعت. ساعت‌های پر شده قابل انتخاب نیستند.</p>
        <Tabs value={defaultTab} onValueChange={handleTabChange} className="w-full mt-4 bg-white font-IranSans" dir="rtl">
          <div className="sticky top-0 z-20 border-b border-[#EAEAEA] bg-white px-1 pt-2 pb-0 shadow-[0_4px_12px_-8px_rgba(16,24,40,0.12)]">
            <TabsList className="h-auto w-full justify-between overflow-x-hidden rounded-none bg-transparent p-0">
              {carInspectionDateTime.map((item: any) => (
                <TabsTrigger
                  key={item.Id}
                  className="flex min-w-0 flex-1 flex-col whitespace-normal text-[#55565A] data-[state=active]:text-[#416CEA] data-[state=active]:!border-b data-[state=active]:border-b-[#416CEA] data-[state=active]:shadow-none px-1 mx-0.5 pb-3"
                  value={item.Id}
                >
                  {item.Title.split(" ").map((word: string, idx: number) => (
                    <span key={idx}>{word}</span>
                  ))}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value={defaultTab} className="mt-4 grid grid-cols-2 gap-2 px-2 pb-24">

            {carInspectionDateTime?.filter((item: any) => item.Id == defaultTab)?.[0]?.Hours.every((item:any) => item.IsDisabled) && (
              <div className="col-span-2 my-6 flex justify-center px-2">
                <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-[#FFD8B8] bg-gradient-to-b from-[#FFF9F3] to-[#FFF3E8] px-6 py-8 text-center shadow-[0_8px_28px_rgba(255,122,24,0.1)]">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF8A3D]/15 text-[#FF7A18]">
                    <CalendarRemove01Icon size={34} />
                  </div>
                  <p className="text-base font-semibold leading-7 text-[#101117]">
                    ظرفیت این روز تکمیل شد
                  </p>
                  <p className="mt-2 text-sm font-light leading-6 text-[#55565A]">
                    دو زمان جایگزین:
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {carInspectionDateTime
                      .filter((day: any) => day.Id !== defaultTab && hasAvailableHours(day))
                      .slice(0, 2)
                      .map((day: any) => (
                        <button
                          key={day.Id}
                          type="button"
                          onClick={() => handleTabChange(day.Id)}
                          className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#9A3412]"
                        >
                          {day.Title}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}
            {carInspectionDateTime?.filter((item: any) => item.Id == defaultTab)?.[0]?.Hours.map((item: any) => (
              <div key={item.Id} className="px-2">

                <RadioGroup value={selectedTime} onValueChange={setSelectedTime}>
                  <InspectionTimeCard
                    selected={selectedTime}
                    onSelect={setSelectedTime}
                    inspectionType={String(item.Id)}
                    data={item}
                  />
                </RadioGroup>
                      
              </div>
            ))}

          </TabsContent>
        </Tabs>
        </>
      )}

      <div className="px-4">
        <FunnelSupportLinks context="انتخاب زمان کارشناسی" prompt="اگر زمان مناسب نیست، هماهنگ می‌کنیم" />
      </div>

      <FlowStepFooter className="justify-between lg:sticky lg:bg-white">
        <div>
          <Button disabled={loading || !selected || Boolean(shouldShowTimeTabs && !selectedTime)} onClick={moveToFinalConfirm} type="submit" className="bg-[#416CEA] text-white rounded-3xl py-6 px-12">
            {
              loading ? "لطفا منتظر بمانید..." : "تایید و ادامه"
            }
          </Button>
          {shouldShowTimeTabs && !selectedTime ? (
            <p className="mt-2 text-xs font-medium text-[#B91C1C]">اول یک ساعت آزاد را انتخاب کنید</p>
          ) : null}
        </div>
        <StoredInspectionPriceDisplay />
      </FlowStepFooter>
    </div>
  );
}

