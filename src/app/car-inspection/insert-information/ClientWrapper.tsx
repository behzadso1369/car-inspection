"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import OtpMoldal from "./otpModal";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import instance from "@/helper/interceptor";
import { ApiHelper } from "@/helper/api-request";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { FlowStepFooter } from "@/components/flow/FlowStepFooter";
import { StoredInspectionPriceDisplay } from "../components/DiscountPriceDisplay";
import { FunnelSupportLinks } from "../components/FunnelUx";

export default function ClientWrapper() {
  const [openModal, setOpenModal] = useState(false);
  const [sendSMS, setSendSMS] = useState(false);
  const [smsError, setSmsError] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState<any>(null);
  const router = useRouter();
  
  useEffect(() => {
    router.prefetch('./inspection-location');
  }, [router]);

  const formSchema = z.object({
    name: z.string().trim().min(2, "نام و نام خانوادگی را وارد کنید"),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^09\d{9}$/, "شماره موبایل را با ۰۹ و ۱۱ رقم وارد کنید"),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phoneNumber: ""
    },
  });

  useEffect(() => {
    const phone = localStorage.getItem("phoneNumber");
    if (phone) form.setValue("phoneNumber", phone);
  }, [form]);

  const login = (value: any) => {
    setSendSMS(true);
    setSmsError("");
    instance.post(ApiHelper.get("CheckPhoneNumber"), {
      phoneNumber: value
    }).then((res: any) => {
      
      if (res?.isRegistered) {
        if(res?.remainingSeconds) {
          setRemainingSeconds(res?.remainingSeconds);
        }
        setSendSMS(false);
        setOpenModal(true);
        localStorage.setItem("userId", res?.userId);
      } else {
        setSendSMS(false);
        router.push("/register");
      }
    }).catch(() => {
      setSendSMS(false);
      setSmsError("ارسال پیامک انجام نشد. شماره را بررسی کنید و دوباره بزنید.");
    });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    setSmsError("");
    localStorage.setItem("phoneNumber",values.phoneNumber);
    localStorage.setItem("inspectionContactName", values.name);
    instance.post(ApiHelper.get("UserRegister"), values)
      .then((res: any) => {
        
        if (res) {
          if (res?.isRegistered) {
            login(values.phoneNumber);
          }
          
        } else {
          setOpenModal(false);
        }
      }).catch(() => {
        setOpenModal(false);
        setSmsError("ارسال پیامک انجام نشد. شماره را بررسی کنید و دوباره بزنید.");
      });
  }

  return (
    <div className="bg-white font-IranSans min-h-screen pb-[calc(7rem+var(--keyboard-inset,0px))] lg:pb-0">
      <div className="px-4">
        <div className="bg-white px-4 py-6 rounded-3xl my-6">
          <div className="flex items-center">
            <div className="aspect-[2] relative w-16 h-8 ml-4">
              <Image src="/step3.png" alt="step3.png" fill sizes="64px" quality={70} className="object-fill" />
            </div>
            <div>
              <h3 className="text-base text-black my-2 font-medium">۳. شماره برای هماهنگی</h3>
              <h4 className="text-[#55565A] font-light text-sm">بعدی: محل کارشناسی. انتخاب پکیج ذخیره شده است.</h4>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-[#101117] font-light my-2">نام و نام خانوادگی *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="نام و نام خانوادگی" className="px-4 h-12 items-center !py-4 border border-[#DFDFDF] rounded-full text-[#55565A] placeholder:text-[#C5C9D3] text-base" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-[#101117] font-light my-2">شماره موبایل</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="09123456789" className="px-4 h-12 items-center !py-4 border border-[#DFDFDF] rounded-full text-[#55565A] placeholder:text-[#C5C9D3] text-base" />
                  </FormControl>
                  <FormDescription className="py-2 px-2">
                    فقط برای هماهنگی کارشناس؛ اسپم نمی‌کنیم. شماره را با صفر وارد کنید.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FunnelSupportLinks
              context="هماهنگی قبل از پیامک تایید"
              prompt="اگر پیامک نمی‌خواهید، همین حالا تماس بگیرید"
            />
            <FlowStepFooter className="justify-between">
              <Dialog open={openModal} onOpenChange={setOpenModal}>
                <OtpMoldal openModal={openModal} setOpnModal={setOpenModal} remainingSeconds={remainingSeconds} />
              </Dialog>
              
              <div className="min-w-0">
                <Button disabled={sendSMS} type="submit" className="bg-[#416CEA] text-white rounded-3xl py-6 px-12">
                  {sendSMS ? "در حال ارسال پیامک..." : "ارسال پیامک"}
                </Button>
                {smsError ? (
                  <p className="mt-2 max-w-[16rem] text-xs leading-6 text-[#B91C1C]" role="alert">
                    {smsError}
                  </p>
                ) : (
                  <p className="mt-2 max-w-[16rem] text-[11px] leading-5 text-[#6B6C70]">
                    بعد از زدن دکمه، وضعیت ارسال و تایمر کد را می‌بینید.
                  </p>
                )}
              </div>
              <StoredInspectionPriceDisplay />
            </FlowStepFooter>
          </form>
        </Form>
      </div>
    </div>
  );
}

