// SSR - Server Component
import { Metadata } from "next";
import ClientWrapper from "./ClientWrapper";

export const revalidate = 0; // Dynamic - هر بار fresh

export const metadata: Metadata = {
  title: { absolute: "پرداخت ناموفق | کارماچک" },
  description: "پرداخت سفارش انجام نشد. می‌توانید دوباره تلاش کنید یا وضعیت را در پروفایل ببینید.",
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_SITE_URL || "https://carmacheck.com"}/payment/failed`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PaymentFailed() {
  return <ClientWrapper />;
}
