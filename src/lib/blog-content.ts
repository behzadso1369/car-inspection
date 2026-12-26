export interface TocItem {
  id: string;
  text: string;
  level: number;
}

/**
 * متن TOC به‌صورت React text رندر می‌شود، نه HTML؛ بنابراین entityهایی مثل
 * `&zwnj;` باید به نویسهٔ واقعی تبدیل شوند تا نیم‌فاصله فارسی دیده شود.
 */
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, "\u00A0")
    .replace(/&zwnj;/gi, "\u200C")
    .replace(/&zwj;/gi, "\u200D")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    );
}

const EMBEDDED_TOC_BLOCK_RE =
  /<(?:nav|div)\b(?=[^>]*\btable-of-contents\b)[^>]*>[\s\S]*?<\/(?:nav|div)>/i;

/** عناوین کمکی که در فهرست کنار مقاله نمی‌آیند */
const SIDEBAR_TOC_SKIP = new Set(["fehrest", "kholase", "faq-title"]);

function shouldSkipSidebarToc(text: string, id: string): boolean {
  if (SIDEBAR_TOC_SKIP.has(id)) return true;
  if (text === "فهرست مطالب" || text === "خلاصه در یک دقیقه") return true;
  return false;
}

function parseEmbeddedTocLinks(navHtml: string): TocItem[] {
  const items: TocItem[] = [];
  const seen = new Set<string>();
  const linkRe =
    /<a\s+[^>]*href\s*=\s*["']#([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(navHtml)) !== null) {
    const id = match[1].trim();
    const text = decodeHtmlEntities(
      match[2].replace(/<[^>]+>/g, "").trim()
    );
    if (!id || !text || seen.has(id)) continue;
    seen.add(id);
    items.push({ id, text, level: 2 });
  }
  return items;
}

/**
 * پردازش محتوای HTML بلاگ در سمت سرور.
 * فهرست embed از body جدا می‌شود و لینک‌هایش برای UI/SEO برمی‌گردد؛ idهای H2 حفظ می‌شوند.
 */
export function processBlogContent(htmlContent: string): {
  processed: string;
  toc: TocItem[];
  hadEmbeddedTocNav: boolean;
} {
  if (!htmlContent) {
    return { processed: "", toc: [], hadEmbeddedTocNav: false };
  }

  let bodyHtml = htmlContent;
  let tocFromNav: TocItem[] = [];
  const navMatch = bodyHtml.match(EMBEDDED_TOC_BLOCK_RE);
  const hadEmbeddedTocNav = !!navMatch;

  if (navMatch) {
    tocFromNav = parseEmbeddedTocLinks(navMatch[0]);
    bodyHtml = bodyHtml.replace(EMBEDDED_TOC_BLOCK_RE, "");
  }

  const tocFromHeadings: TocItem[] = [];
  let autoIndex = 0;

  const processed = bodyHtml.replace(
    /<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi,
    (_match, attrs: string, inner: string) => {
      const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, "")).trim();
      const existingIdMatch = attrs.match(
        /\sid\s*=\s*("([^"]*)"|'([^']*)')/i
      );
      let finalId = existingIdMatch
        ? (existingIdMatch[2] || existingIdMatch[3] || "").trim()
        : "";
      if (!finalId) {
        finalId = `section-${autoIndex++}`;
      }

      if (
        tocFromNav.length === 0 &&
        !shouldSkipSidebarToc(text, finalId)
      ) {
        tocFromHeadings.push({ id: finalId, text, level: 2 });
      }

      const cleanedAttrs = attrs.replace(
        /\s+id\s*=\s*("[^"]*"|'[^']*')/gi,
        ""
      );
      return `<h2${cleanedAttrs} id="${finalId}">${inner}</h2>`;
    }
  );

  const toc = tocFromNav.length > 0 ? tocFromNav : tocFromHeadings;

  return { processed, toc, hadEmbeddedTocNav };
}