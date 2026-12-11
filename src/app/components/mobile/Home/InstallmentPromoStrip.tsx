import Link from "next/link";

const INSTALLMENT_LINKS = [
  {
    href: "/car-inspection-installment",
    label: "کارشناسی قسطی خودرو",
    description: "پرداخت هزینه کارشناسی در ۴ قسط با دیجی‌پی",
  },
  {
    href: "/motorcycle-inspection-installment",
    label: "کارشناسی قسطی موتور",
    description: "بررسی موتورسیکلت با اعتبار چهارقسطه",
  },
] as const;

export default function InstallmentPromoStrip() {
  return (
    <section
      dir="rtl"
      className="bg-[#F4F6FB] px-4 py-8 font-IranSans lg:px-36"
      aria-labelledby="home-installment-heading"
    >
      <div className="mx-auto max-w-4xl">
        <h2
          id="home-installment-heading"
          className="text-center text-lg font-bold text-[#101117] lg:text-xl"
        >
          کارشناسی قسطی با دیجی‌پی
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm leading-7 text-[#55565A]">
          هزینه کارشناسی را به‌جای پرداخت یکجا، در ۴ قسط بپردازید.
        </p>
        <nav
          aria-label="لینک‌های کارشناسی قسطی"
          className="mt-5 grid gap-3 sm:grid-cols-2"
        >
          {INSTALLMENT_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-[#D8E0F0] bg-white px-4 py-4 transition-colors hover:border-[#3456bb] hover:bg-[#F8FAFF]"
            >
              <span className="block text-sm font-bold text-[#101117] sm:text-[15px]">
                {item.label}
              </span>
              <span className="mt-1 block text-xs leading-6 text-[#55565A] sm:text-sm">
                {item.description}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
