import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  /** "dark" for light text over hero photography; "light" for ivory surfaces. */
  tone?: "dark" | "light";
}

/**
 * Accessible breadcrumb trail: ordered list inside a labelled nav, with the
 * current page marked aria-current="page" and separators hidden from AT.
 */
export function Breadcrumbs({ items, tone = "dark" }: BreadcrumbsProps) {
  const isDark = tone === "dark";
  return (
    <nav aria-label="Breadcrumb" className={isDark ? "on-dark text-ivory" : "text-charcoal"}>
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium uppercase tracking-[0.16em]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-3">
              {index > 0 ? (
                <span aria-hidden="true" className={isDark ? "text-champagne" : "text-gold-text"}>
                  /
                </span>
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={`underline-offset-4 transition-opacity hover:opacity-75 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 ${
                    isDark ? "text-ivory/85" : "text-muted"
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className={isDark ? "text-ivory" : "text-charcoal"}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
