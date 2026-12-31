import Link from "next/link";

interface WordmarkProps {
  href?: string;
  className?: string;
  compact?: boolean;
  /** Render a non-interactive lockup for design specimens or footers. */
  staticMark?: boolean;
}

/**
 * Aurel Voyages lockup: AV monogram, hairline rule, tracked serif wordmark.
 * Uses currentColor so a single lockup works on ivory and over photography.
 */
export function Wordmark({
  href = "/",
  className = "",
  compact = false,
  staticMark = false,
}: WordmarkProps) {
  const content = (
    <>
      <svg
        viewBox="0 0 44 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="square"
        className={compact ? "h-6 w-8 shrink-0" : "h-7 w-9 shrink-0"}
        aria-hidden="true"
      >
        <path d="M2 29 L11.5 3 L21 29" />
        <path d="M6 20.5 H17" />
        <path d="M21 3 L30.5 29 L40 3" />
      </svg>
      <span className="h-5 w-px shrink-0 bg-current opacity-40" aria-hidden="true" />
      <span
        className={`font-editorial whitespace-nowrap uppercase tracking-[0.26em] ${
          staticMark ? "" : "transition-opacity duration-200 group-hover:opacity-80"
        } ${compact ? "text-[13px]" : "text-[14px] md:text-[15px]"}`}
        aria-hidden="true"
      >
        Aurel Voyages
      </span>
    </>
  );

  const classes = `inline-flex items-center gap-3 text-current ${
    staticMark ? "" : "group focus-visible:outline-offset-4"
  } ${className}`.trim();

  if (staticMark) {
    return (
      <span className={classes} role="img" aria-label="Aurel Voyages">
        {content}
      </span>
    );
  }

  return (
    <Link href={href} aria-label="Aurel Voyages — home" className={classes}>
      {content}
    </Link>
  );
}
