"use client";

import { Button } from "@/components/ui/button";
import { ApiHelper } from "@/helper/api-request";
import instance from "@/helper/interceptor";
import {
  paymentSuccessUrl,
  verifyDigipayInstallment,
} from "@/lib/payment/digipay";
import { formatToman, walletApi } from "@/lib/wallet";
import {
  CheckmarkCircle01Icon,
  Tick02Icon,
  UserCircleIcon,
  Wallet01Icon,
} from "hugeicons-react";
import moment from "jalali-moment";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ClientWrapper() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [verifying, setVerifying] = useState(false);

  const gateway = searchParams.get("gateway");
  const isDigipay =
    gateway === "digipay" || paymentStatus?.gateway === "Digipay";

  const getPaymentStatus = () => {
    const orderId = searchParams.get("orderId");
    if (!orderId) {
      setLoading(false);
      return;
    }

    const vehicleKind = searchParams.get("vehicleKind") === "2" ? "2" : "1";
    const url = `${ApiHelper.get("Payment")}/${orderId}?vehicleKind=${vehicleKind}`;

    instance
      .get(url)
      .then((res: any) => {
        setPaymentStatus(res);
        setLoading(false);
      })
      .catch((error: any) => {
        console.error("Error fetching payment status:", error);
        setLoading(false);
      });

    walletApi
      .getBalance()
      .then((res) => {
        if (res?.balance != null) setWalletBalance(res.balance);
      })
      .catch(() => undefined);
  };

  const moveToProfile = () => {
    router.push("/Profile");
  };

  const moveToWallet = () => {
    router.push("/wallet");
  };

  const checkDigipayPayment = async () => {
    const orderId = Number(searchParams.get("orderId"));
    const vehicleKind = searchParams.get("vehicleKind") === "2" ? 2 : 1;
    if (!orderId) return;

    setVerifying(true);
    try {
      const body: {
        paymentId?: number;
        providerId?: string;
        trackingCode?: string;
        type?: number;
      } = {};
      if (paymentStatus?.paymentId) body.paymentId = paymentStatus.paymentId;
      if (paymentStatus?.providerId) body.providerId = paymentStatus.providerId;
      if (paymentStatus?.trackId)
        body.trackingCode = String(paymentStatus.trackId);
      if (paymentStatus?.ticketType != null)
        body.type = paymentStatus.ticketType;

      if (!body.paymentId && !body.providerId && paymentStatus?.trackId) {
        await walletApi.verifyPayment(paymentStatus.trackId);
      } else if (body.paymentId || body.providerId) {
        await verifyDigipayInstallment(body);
      } else {
        toast.error("اطلاعات پرداخت برای بررسی یافت نشد.");
        return;
      }
      window.location.assign(paymentSuccessUrl(orderId, vehicleKind));
    } catch {
      toast.error("بررسی پرداخت ناموفق بود. لطفاً دوباره تلاش کنید.");
    } finally {
      setVerifying(false);
    }
  };

  const showVerifyDigipay =
    isDigipay && paymentStatus && paymentStatus.hasPayment === false;

  useEffect(() => {
    getPaymentStatus();
  }, [searchParams]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="relative min-h-[70vh] overflow-hidden bg-[#F7F8FC] font-IranSans"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,#D1FAE5_0%,transparent_55%)]" />
        <div className="relative mx-auto flex max-w-lg flex-col items-center px-4 pb-28 pt-16 text-center">
          <div className="h-16 w-16 animate-pulse rounded-full bg-[#F1F3F8]" />
          <div className="mt-6 h-6 w-48 animate-pulse rounded-full bg-[#E8ECF4]" />
          <div className="mt-3 h-4 w-64 animate-pulse rounded-full bg-[#EEF1F7]" />
          <p className="mt-8 text-sm font-medium text-[#6B6C70]">
            در حال بارگذاری نتیجه پرداخت...
          </p>
        </div>
      </main>
    );
  }

  const paidAtLabel = paymentStatus?.paidAt
    ? moment(paymentStatus.paidAt)
        .locale("fa")
        .format("YYYY/MM/DD ساعت HH:mm:ss")
    : "—";

  return (
    <main
      dir="rtl"
      className="relative min-h-[70vh] overflow-hidden bg-[#F7F8FC] font-IranSans"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_-12%,#A7F3D0_0%,transparent_58%)]" />
      <div className="pointer-events-none absolute -left-24 top-40 h-56 w-56 rounded-full bg-[#10B981]/[0.08] blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-32 h-48 w-48 rounded-full bg-[#34D399]/[0.1] blur-3xl" />

      <div className="relative mx-auto max-w-lg px-4 pb-36 pt-10 md:pt-14">
        <section className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/90 shadow-[0_18px_50px_rgba(16,17,23,0.08)] backdrop-blur-sm">
          <div className="relative px-6 pb-8 pt-10 text-center md:px-8">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-gradient-to-b from-[#D1FAE5] to-[#A7F3D0] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-[0_8px_24px_rgba(5,150,105,0.18)]">
                <CheckmarkCircle01Icon
                  size={36}
                  color="#059669"
                  strokeWidth={1.8}
                />
              </div>
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#047857]">
              <Tick02Icon size={14} color="#047857" />
              پرداخت موفق
            </p>

            <h1 className="mt-4 text-2xl font-black leading-10 text-[#101117] md:text-3xl md:leading-[2.75rem]">
              {isDigipay
                ? "پرداخت اقساطی با موفقیت انجام شد"
                : "پرداخت شما با موفقیت انجام شد"}
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#55565A] md:text-base md:leading-8">
              سفارش شما ثبت شد. می‌توانید از پروفایل وضعیت کارشناسی را ببینید یا
              موجودی کیف‌پول را مشاهده کنید.
            </p>

            {isDigipay && paymentStatus?.ticketTypeTitle ? (
              <div className="mt-5 rounded-2xl border border-[#A7F3D0] bg-[#F0FDF4] px-4 py-3 text-sm leading-7 text-[#065F46]">
                روش پرداخت: {paymentStatus.ticketTypeTitle}
              </div>
            ) : null}
            {!isDigipay && paymentStatus?.gateway === "Digipay" ? (
              <div className="mt-5 rounded-2xl border border-[#A7F3D0] bg-[#F0FDF4] px-4 py-3 text-sm leading-7 text-[#065F46]">
                درگاه: دیجی‌پی
              </div>
            ) : null}
          </div>

          {(paymentStatus || walletBalance != null) && (
            <div className="space-y-3 border-t border-[#EEF1F7] bg-[#FBFCFE] px-5 py-5 md:px-7">
              {paymentStatus ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#E8ECF4] bg-white px-4 py-4 text-right">
                    <p className="text-xs font-medium text-[#6B6C70]">
                      کد پیگیری سفارش
                    </p>
                    <p className="mt-2 text-base font-black tracking-wide text-[#101117] direction-ltr">
                      {paymentStatus?.trackId || "—"}
                    </p>
                  </div>

                  {paymentStatus?.status ? (
                    <div className="rounded-2xl border border-[#E8ECF4] bg-white px-4 py-4 text-right">
                      <p className="text-xs font-medium text-[#6B6C70]">
                        مبلغ سفارش
                      </p>
                      <p className="mt-2 text-base font-black text-[#101117]">
                        {Number(paymentStatus?.amount || 0).toLocaleString(
                          "fa-IR",
                        )}{" "}
                        تومان
                      </p>
                    </div>
                  ) : null}

                  <div className="rounded-2xl border border-[#E8ECF4] bg-white px-4 py-4 text-right sm:col-span-2">
                    <p className="text-xs font-medium text-[#6B6C70]">
                      تاریخ پرداخت
                    </p>
                    <p className="mt-2 text-base font-black text-[#101117]">
                      {paidAtLabel}
                    </p>
                  </div>
                </div>
              ) : null}

              {walletBalance != null ? (
                <div className="flex items-start gap-3 rounded-2xl border border-[#E8ECF4] bg-white px-4 py-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#059669]">
                    <Wallet01Icon size={22} color="#059669" />
                  </div>
                  <div className="min-w-0 flex-1 text-right">
                    <p className="text-xs font-medium text-[#6B6C70]">
                      موجودی کیف‌پول
                    </p>
                    <p className="mt-1 text-base font-black text-[#101117]">
                      {formatToman(walletBalance)}
                    </p>
                    <p className="mt-1 text-xs leading-6 text-[#55565A]">
                      موجودی به‌روز کیف‌پول شما بعد از این پرداخت.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>

        <div className="mt-5 rounded-2xl border border-[#E8ECF4] bg-white/80 px-4 py-3 text-center text-xs leading-6 text-[#6B6C70] backdrop-blur-sm">
          رسید پرداخت و جزئیات سفارش در پروفایل شما قابل مشاهده است.
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#E8ECF4] bg-white/95 px-4 py-4 backdrop-blur-md lg:static lg:mt-2 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <div className="mx-auto flex w-full max-w-lg flex-col gap-3 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:pb-0">
          {showVerifyDigipay ? (
            <Button
              onClick={checkDigipayPayment}
              disabled={verifying}
              type="button"
              className="h-12 w-full rounded-2xl bg-[#0f766e] text-base font-bold text-white shadow-[0_10px_28px_rgba(15,118,110,0.28)] hover:bg-[#0d9488]"
            >
              {verifying ? "در حال بررسی..." : "بررسی پرداخت"}
            </Button>
          ) : null}
          <Button
            onClick={moveToProfile}
            type="button"
            className="h-12 w-full rounded-2xl bg-[#059669] text-base font-bold text-white shadow-[0_10px_28px_rgba(5,150,105,0.28)] hover:bg-[#047857]"
          >
            <UserCircleIcon size={20} className="ml-2" />
            بازگشت به پروفایل
          </Button>
          <Button
            onClick={moveToWallet}
            type="button"
            variant="outline"
            className="h-12 w-full rounded-2xl border-[#A7F3D0] bg-white text-base font-bold text-[#047857] hover:bg-[#ECFDF5]"
          >
            <Wallet01Icon size={20} className="ml-2" />
            مشاهده کیف پول
          </Button>
        </div>
      </div>
    </main>
  );
}
