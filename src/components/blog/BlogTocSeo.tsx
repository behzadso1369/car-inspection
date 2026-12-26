import type { TocItem } from "@/lib/blog-content";

/** لینک‌های فهرست در HTML اولیه برای خزیدن؛ UI جداگانه رندر می‌شود */
export function BlogTocSeo({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="فهرست مطالب مقاله" className="sr-only">
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`}>{item.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}