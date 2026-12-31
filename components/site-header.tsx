"use client";

import { useEffect, useId, useRef, useState } from "react";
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

export function SiteHeader({
  links = canonicalNavLinks,
  activeHref,
  variant = "inverse",
  className = "",
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isInverse = variant === "inverse";

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleNavClick = () => setMenuOpen(false);

  return (
    <header
      className={`on-dark absolute inset-x-0 top-0 z-50 ${
        isInverse ? "text-ivory" : "border-b border-charcoal/10 bg-ivory text-charcoal"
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
                className={`relative py-2 text-[12px] font-medium uppercase tracking-[0.18em] transition-opacity duration-200 hover:opacity-75 ${
                  active ? "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-champagne" : ""
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          ref={toggleRef}
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center text-current md:hidden"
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
        </button>
      </div>

      {menuOpen ? (
        <div
          id={menuId}
          className="menu-panel on-dark absolute inset-x-0 top-16 border-t border-champagne/20 bg-midnight px-5 pb-10 pt-8 text-ivory shadow-2xl md:hidden"
        >
          <div className="mx-auto max-w-[1280px]">
            <p className="eyebrow mb-6 text-champagne">Private journeys</p>
            <nav aria-label="Mobile primary" className="flex flex-col">
              {links.map((link, index) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={handleNavClick}
                  aria-current={activeHref === link.href ? "page" : undefined}
                  className="font-editorial flex items-baseline justify-between border-b border-ivory/10 py-4 text-[34px] leading-none text-ivory transition-colors hover:text-champagne"
                >
                  <span>{link.label}</span>
                  <span className="font-body text-[12px] tracking-[0.18em] text-champagne">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
