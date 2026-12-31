"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/wordmark";

export interface NavLink {
  label: string;
  href: string;
}

export const canonicalNavLinks: readonly NavLink[] = [
  { label: "Destinations", href: "/destinations" },
  { label: "Planner", href: "/planner" },
  { label: "Concierge", href: "/concierge" },
] as const;

interface SiteHeaderProps {
  links?: readonly NavLink[];
  activeHref?: string;
  variant?: "inverse" | "default";
  className?: string;
}

const menuFocusableSelector =
  'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

export function SiteHeader({
  links = canonicalNavLinks,
  activeHref,
  variant = "inverse",
  className = "",
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isInverse = variant === "inverse";

  const closeMenu = useCallback((restoreFocus = true) => {
    if (detailsRef.current) detailsRef.current.open = false;
    setMenuOpen(false);
    if (restoreFocus) summaryRef.current?.focus({ preventScroll: true });
  }, []);

  // The native details element is the no-JS fallback. With JavaScript, move
  // focus into the drawer and keep Tab/Shift+Tab inside the toggle + drawer.
  useEffect(() => {
    if (!menuOpen) return;

    const firstLink = panelRef.current?.querySelector<HTMLElement>("a[href]");
    firstLink?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = [
        summaryRef.current,
        ...Array.from(
          panelRef.current?.querySelectorAll<HTMLElement>(menuFocusableSelector) ?? [],
        ),
      ].filter((element): element is HTMLElement => element !== null);

      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement as HTMLElement | null;

      if (!active || !focusable.includes(active)) {
        event.preventDefault();
        (event.shiftKey ? last : firstLink ?? first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeMenu, menuOpen]);

  const handleNavClick = (link: NavLink) => {
    if (detailsRef.current) detailsRef.current.open = false;
    setMenuOpen(false);

    // Anchor targets are focusable so selecting a mobile link transfers focus
    // to the destination instead of leaving it on a hidden drawer control.
    if (link.href.startsWith("#")) {
      document.getElementById(link.href.slice(1))?.focus({ preventScroll: true });
    } else {
      summaryRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <header
      className={`${
        isInverse
          ? "on-dark absolute inset-x-0 top-0 z-50 text-ivory"
          : "relative z-50 border-b border-charcoal/10 bg-ivory text-charcoal"
      } ${className}`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 md:h-20 md:px-8 lg:px-16">
        <Wordmark />

        <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
          {links.map((link) => {
            const active = activeHref === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-2 text-[12px] font-medium uppercase tracking-[0.18em] transition-opacity duration-200 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  active ? "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-champagne" : ""
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <details
          ref={detailsRef}
          className="md:hidden"
          onToggle={() => setMenuOpen(detailsRef.current?.open ?? false)}
        >
          <summary
            ref={summaryRef}
            aria-label="Navigation menu"
            aria-controls={menuId}
            className="inline-flex h-11 w-11 cursor-pointer list-none items-center justify-center text-current focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
          >
            <span className="flex h-4 w-7 flex-col justify-between" aria-hidden="true">
              <span
                className={`block h-px w-full bg-current transition-transform duration-200 ${
                  menuOpen ? "translate-y-[7.5px] rotate-45" : ""
                }`}
              />
              <span className={`block h-px w-full bg-current ${menuOpen ? "opacity-0" : ""}`} />
              <span
                className={`block h-px w-full bg-current transition-transform duration-200 ${
                  menuOpen ? "-translate-y-[7.5px] -rotate-45" : ""
                }`}
              />
            </span>
          </summary>

          <div
            ref={panelRef}
            id={menuId}
            role="dialog"
            aria-label="Mobile navigation"
            aria-modal={menuOpen ? true : undefined}
            className="menu-panel on-dark fixed inset-x-0 bottom-0 top-16 h-auto overflow-y-auto overscroll-contain border-t border-champagne/20 bg-midnight px-5 pb-10 pt-8 text-ivory shadow-2xl md:hidden"
          >
            <div className="mx-auto max-w-[1280px]">
              <p className="eyebrow mb-6 text-champagne">Private journeys</p>
              <nav aria-label="Mobile primary" className="flex flex-col">
                {links.map((link, index) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => handleNavClick(link)}
                    aria-current={activeHref === link.href ? "page" : undefined}
                    className="font-editorial flex items-baseline justify-between border-b border-ivory/10 py-4 text-[34px] leading-[1.08] text-ivory transition-colors hover:text-champagne focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <span>{link.label}</span>
                    <span className="font-body text-[12px] tracking-[0.18em] text-champagne">
                      0{index + 1}
                    </span>
                  </Link>
                ))}
              </nav>
              <p className="mt-6 text-[12px] leading-relaxed text-ivory/65">
                M1 static preview. Destination, planner and concierge routes are deferred.
              </p>
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
