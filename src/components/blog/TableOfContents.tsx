"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ListTree } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  items: TOCItem[];
  className?: string;
  /** بعد از تصویر شاخص: آکاردئون؛ سایدبار دسکتاپ: لیست چسبان */
  variant?: "accordion" | "sidebar";
  /** آکاردئون در بار اول باز باشد (فقط دسکتاپ) */
  defaultOpen?: boolean;
}

export function TableOfContents({
  items,
  className,
  variant = "accordion",
  defaultOpen = false,
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100;

      for (let i = items.length - 1; i >= 0; i--) {
        const element = document.getElementById(items[i].id);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveId(items[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [items]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });

      window.history.pushState(null, "", `${pathname}#${id}`);
    }
  };

  if (items.length === 0) {
    return null;
  }

  const linkList = (
    <ol className="m-0 list-decimal space-y-0.5 ps-5">
      {items.map((item, index) => (
        <li key={item.id} className="marker:text-[#3456bb] marker:font-semibold">
          <a
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(item.id);
            }}
            className={cn(
              "block rounded-lg px-2 py-2 text-sm leading-7 transition-colors",
              "text-[#55565A] hover:bg-[#EEF2FD] hover:text-[#3456bb]",
              activeId === item.id && "bg-[#EEF2FD] font-semibold text-[#3456bb]"
            )}
          >
            <span className="sr-only">{`بخش ${index + 1}: `}</span>
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (variant === "accordion") {
    return (
      <nav
        className={cn(
          "rounded-2xl border border-[#E2E8F4] bg-white shadow-[0_8px_28px_rgba(16,17,23,0.07)]",
          className
        )}
        dir="rtl"
        aria-label="فهرست مطالب"
      >
        <Accordion
          type="single"
          collapsible
          defaultValue={defaultOpen ? "toc" : undefined}
          className="w-full"
        >
          <AccordionItem value="toc" className="border-0">
            <AccordionTrigger
              className={cn(
                "items-center px-4 py-4 text-right hover:no-underline",
                "flex-row-reverse justify-between gap-3",
                "[&>svg]:h-6 [&>svg]:w-6 [&>svg]:shrink-0 [&>svg]:text-[#3456bb]",
                "[&>svg]:stroke-[2.75] [&>svg]:opacity-100"
              )}
            >
              <span className="flex flex-1 items-center justify-between gap-3 pe-1">
                <span className="text-base font-bold text-[#101117]">
                  فهرست مطالب
                </span>
                <span className="rounded-full bg-[#EEF2FD] px-2.5 py-0.5 text-xs font-bold text-[#3456bb]">
                  {items.length.toLocaleString("fa-IR")} بخش
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="border-t border-[#EEF2FD] px-4 pb-4 pt-2">
              {linkList}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </nav>
    );
  }

  return (
    <nav
      className={cn(
        "sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl border border-[#E2E8F4] bg-white p-4 shadow-[0_8px_24px_rgba(16,17,23,0.04)]",
        className
      )}
      dir="rtl"
      aria-label="فهرست مطالب"
    >
      <p className="mb-3 flex items-center gap-2 text-xs font-bold text-[#6B6C70]">
        <ListTree className="h-4 w-4 text-[#3456bb]" aria-hidden />
        در این مقاله
      </p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.id);
              }}
              className={cn(
                "flex items-start gap-2 rounded-lg px-2.5 py-2 text-sm leading-6 transition-colors",
                "text-[#55565A] hover:text-[#3456bb]",
                activeId === item.id && "font-medium text-[#3456bb]"
              )}
            >
              <ChevronLeft className="mt-1 h-4 w-4 shrink-0" aria-hidden />
              <span>{item.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}