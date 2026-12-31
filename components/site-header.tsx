"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/wordmark";

export interface NavLink {
  label: string;
  href: string;
}

/**
 * Functional public route for Destinations; Planner (M3) and Concierge (M4)
 * stay honest homepage preview anchors until those milestones ship.
 */
export const canonicalNavLinks: readonly NavLink[] = [
  { label: "Destinations", href: "/destinations" },
  { label: "Planner", href: "/#planner-preview" },
  { label: "Concierge", href: "/#concierge-preview" },
] as const;

interface SiteHeaderProps {
  links?: readonly NavLink[];
  activeHref?: string;
  variant?: "inverse" | "default";
  className?: string;
}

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
  const isInverse = variant === "inverse";

  const closeMenu = useCallback((restoreFocus = true) => {
    if (detailsRef.current) detailsRef.current.open = false;
    setMenuOpen(false);
    // A summary hidden by the desktop breakpoint cannot receive focus.
    if (restoreFocus && summaryRef.current?.getClientRects().length) {
      summaryRef.current.focus({ preventScroll: true });
    }
  }, []);

  // The native details element remains a non-modal disclosure. JavaScript
  // adds Escape, outside dismissal and breakpoint handling without trapping
  // focus or hiding the rest of the page from assistive technology.
  useEffect(() => {
    if (!menuOpen) return;

    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const details = detailsRef.current;
    const focusDesktopNavigation = () => {
      const header = detailsRef.current?.closest("header");
      const desktopLink = header?.querySelector<HTMLElement>('nav[aria-label="Primary"] a[href]');
      (desktopLink ?? header?.querySelector<HTMLElement>("a[href]"))?.focus({
        preventScroll: true,
      });
    };
    const handleBreakpoint = () => {
      if (!desktopQuery.matches) return;
      closeMenu(false);
      // The mobile summary is hidden at this breakpoint; move focus to a
      // visible desktop control instead of attempting to restore to it.
      focusDesktopNavigation();
    };

    if (desktopQuery.matches) {
      handleBreakpoint();
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeMenu();
    };
    const isOutsideDetails = (target: EventTarget | null) =>
      details !== null && target instanceof Node && !details.contains(target);
    const onFocusIn = (event: FocusEvent) => {
      if (isOutsideDetails(event.target)) closeMenu(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (isOutsideDetails(event.target)) closeMenu(false);
    };

    desktopQuery.addEventListener("change", handleBreakpoint);
    details?.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      desktopQuery.removeEventListener("change", handleBreakpoint);
      details?.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [closeMenu, menuOpen]);

  const handleNavClick = (link: NavLink) => {
    if (detailsRef.current) detailsRef.current.open = false;
    setMenuOpen(false);

    // Anchor targets are focusable so selecting a mobile link transfers focus
    // to the destination instead of leaving it on a hidden drawer control.
    // Homepage preview anchors arrive as "/#section" from other pages; only
    // same-page anchors can receive focus immediately.
    const anchorId = link.href.startsWith("#")
      ? link.href.slice(1)
      : link.href.startsWith("/#") && window.location.pathname === "/"
        ? link.href.slice(2)
        : null;
    if (anchorId) {
      document.getElementById(anchorId)?.focus({ preventScroll: false });
    } else if (!link.href.startsWith("#")) {
      summaryRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <header
      data-site-header={variant}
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
          data-mobile-menu-details
          className="md:hidden"
          onToggle={(event) => {
            const details = event.currentTarget as HTMLDetailsElement;
            setMenuOpen(details.open);
          }}
        >
          <summary
            ref={summaryRef}
            aria-label="Navigation menu"
            aria-controls={menuId}
            aria-expanded={menuOpen || undefined}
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

          {/* The fixed utility is the JavaScript enhancement. The no-JS
              stylesheet in layout.tsx returns this open panel to normal flow. */}
          <div
            id={menuId}
            data-mobile-menu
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
                Planner and concierge previews are on the homepage; both arrive in later
                milestones.
              </p>
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
