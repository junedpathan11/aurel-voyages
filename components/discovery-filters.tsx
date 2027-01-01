"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  buildDiscoveryHref,
  toggleFilter,
  type DiscoveryQuery,
} from "@/lib/discovery";
import type { JourneyStyle, Region } from "@/lib/content";

interface DiscoveryFiltersProps {
  query: DiscoveryQuery;
  regions: readonly Region[];
  styles: readonly JourneyStyle[];
}

const SEARCH_DEBOUNCE_MS = 250;

/**
 * Narrow client component for discovery controls. Region and Style choices
 * are passed from the server-only database catalog; all filter state lives in
 * the URL, so direct links, reload and browser history stay authoritative.
 */
export function DiscoveryFilters({ query, regions, styles }: DiscoveryFiltersProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(query.q);
  const queryRef = useRef(query);
  const lastHrefRef = useRef(buildDiscoveryHref(query));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  queryRef.current = query;

  // Sync the input and baseline when the URL changes through navigation,
  // including browser back/forward and Clear filters.
  useEffect(() => {
    setSearchText(query.q);
    lastHrefRef.current = buildDiscoveryHref(query);
  }, [query]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const pushQuery = (next: DiscoveryQuery) => {
    const href = buildDiscoveryHref(next);
    if (href === lastHrefRef.current) return;
    lastHrefRef.current = href;
    router.push(href, { scroll: false });
  };

  const normalizeSearchText = (value: string) =>
    value.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 100);

  const onSearchChange = (value: string) => {
    setSearchText(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      pushQuery({ ...queryRef.current, q: normalizeSearchText(value) });
    }, SEARCH_DEBOUNCE_MS);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    pushQuery({ ...queryRef.current, q: normalizeSearchText(searchText) });
  };

  const onRegionToggle = (region: Region) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    pushQuery({
      ...queryRef.current,
      regions: toggleFilter(queryRef.current.regions, region),
    });
  };

  const onStyleToggle = (style: JourneyStyle) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    pushQuery({
      ...queryRef.current,
      styles: toggleFilter(queryRef.current.styles, style),
    });
  };

  return (
    <div className="mt-12 space-y-8 md:mt-14">
      <form role="search" onSubmit={onSubmit} className="max-w-[520px]">
        <label htmlFor="discovery-search" className="eyebrow block text-gold-text">
          Search destinations
        </label>
        <input
          id="discovery-search"
          type="search"
          value={searchText}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by destination or country"
          autoComplete="off"
          className="mt-3 min-h-[52px] w-full rounded-[4px] border border-charcoal/25 bg-white/60 px-4 text-[15px] text-charcoal placeholder:text-muted/80 hover:border-charcoal/50 focus-visible:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text md:min-h-[48px]"
        />
      </form>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div className="min-w-0">
          <p id="region-filter-label" className="eyebrow text-gold-text">
            Region
          </p>
          <div
            role="group"
            aria-labelledby="region-filter-label"
            data-scroll-container
            className="mt-3 flex max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-1"
          >
            {regions.map((region) => {
              const pressed = query.regions.includes(region);
              return (
                <button
                  key={region}
                  type="button"
                  data-region-chip={region}
                  aria-pressed={pressed}
                  onClick={() => onRegionToggle(region)}
                  className={`min-h-[48px] shrink-0 whitespace-nowrap rounded-[4px] border px-5 text-[14px] font-medium transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text ${
                    pressed
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-charcoal/25 bg-transparent text-charcoal hover:border-charcoal/60"
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <p id="style-filter-label" className="eyebrow text-gold-text">
            Style
          </p>
          <div
            role="group"
            aria-labelledby="style-filter-label"
            data-scroll-container
            className="mt-3 flex max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-1"
          >
            {styles.map((style) => {
              const pressed = query.styles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  data-style-chip={style}
                  aria-pressed={pressed}
                  onClick={() => onStyleToggle(style)}
                  className={`min-h-[48px] shrink-0 whitespace-nowrap rounded-[4px] border px-5 text-[14px] font-medium transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text ${
                    pressed
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-charcoal/25 bg-transparent text-charcoal hover:border-charcoal/60"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
