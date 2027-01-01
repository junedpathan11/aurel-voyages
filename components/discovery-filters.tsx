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

function cloneQuery(query: DiscoveryQuery): DiscoveryQuery {
  return { q: query.q, regions: [...query.regions], styles: [...query.styles] };
}

/**
 * Narrow client component for discovery controls. Region and Style choices
 * are passed from the server-only database catalog; all committed filter
 * state lives in the URL, so direct links, reload and browser history stay
 * authoritative.
 *
 * Race safety: every interaction updates a single synchronous "intended"
 * query (kept in a ref mirrored to state for rendering) and all navigation
 * derives from it — never from the server-provided `query` prop, which lags
 * behind rapid typing/clicking. Server responses to navigations we issued
 * only confirm state; they never overwrite newer typing. External
 * navigations (browser back/forward, Clear filters links, direct links)
 * cancel any pending debounced search and reconcile input and intended
 * state with the URL.
 */
export function DiscoveryFilters({ query, regions, styles }: DiscoveryFiltersProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(query.q);
  const [intendedQuery, setIntendedQuery] = useState<DiscoveryQuery>(() => cloneQuery(query));

  const intendedQueryRef = useRef<DiscoveryQuery>(cloneQuery(query));
  const syncedHrefRef = useRef(buildDiscoveryHref(query));
  const lastPushedHrefRef = useRef<string | null>(null);
  const issuedHrefsRef = useRef<Set<string>>(new Set());
  const externalNavRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingSearch = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const applyIntended = (next: DiscoveryQuery) => {
    intendedQueryRef.current = next;
    setIntendedQuery(next);
  };

  const pushQuery = (next: DiscoveryQuery) => {
    applyIntended(next);
    const href = buildDiscoveryHref(next);
    if (href === lastPushedHrefRef.current) return;
    lastPushedHrefRef.current = href;
    issuedHrefsRef.current.add(href);
    router.push(href, { scroll: false });
  };

  // Browser back/forward must cancel a pending debounced search and let the
  // effect below reconcile with the URL the history entry describes.
  useEffect(() => {
    const onPopState = () => {
      externalNavRef.current = true;
      cancelPendingSearch();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    return () => cancelPendingSearch();
  }, []);

  // Reconcile with server-rendered URL state.
  useEffect(() => {
    const propHref = buildDiscoveryHref(query);
    if (propHref === syncedHrefRef.current) {
      externalNavRef.current = false;
      return;
    }
    syncedHrefRef.current = propHref;

    const isIssuedResponse =
      !externalNavRef.current && issuedHrefsRef.current.has(propHref);
    externalNavRef.current = false;
    if (isIssuedResponse) {
      // Confirmation of a navigation we issued. The user may already have
      // typed or clicked further ahead; never overwrite that newer input
      // or cancel its pending debounced navigation.
      return;
    }

    // External navigation (back/forward, Clear filters, a direct link):
    // cancel pending debounced search and adopt the URL state wholesale.
    cancelPendingSearch();
    lastPushedHrefRef.current = propHref;
    applyIntended(cloneQuery(query));
    setSearchText(query.q);
  }, [query]);

  const normalizeSearchText = (value: string) =>
    value.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 100);

  const onSearchChange = (value: string) => {
    setSearchText(value);
    // Record the typed text in the intended query synchronously so an
    // immediate facet click or submit merges with it instead of losing it.
    applyIntended({ ...intendedQueryRef.current, q: normalizeSearchText(value) });
    cancelPendingSearch();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      pushQuery(intendedQueryRef.current);
    }, SEARCH_DEBOUNCE_MS);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    cancelPendingSearch();
    pushQuery({ ...intendedQueryRef.current, q: normalizeSearchText(searchText) });
  };

  const onRegionToggle = (region: Region) => {
    cancelPendingSearch();
    pushQuery({
      ...intendedQueryRef.current,
      regions: toggleFilter(intendedQueryRef.current.regions, region),
    });
  };

  const onStyleToggle = (style: JourneyStyle) => {
    cancelPendingSearch();
    pushQuery({
      ...intendedQueryRef.current,
      styles: toggleFilter(intendedQueryRef.current.styles, style),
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
            className="mt-1.5 -mx-1.5 flex max-w-[calc(100%+12px)] gap-2 overflow-x-auto overscroll-x-contain p-1.5"
          >
            {regions.map((region) => {
              const pressed = intendedQuery.regions.includes(region);
              return (
                <button
                  key={region}
                  type="button"
                  data-region-chip={region}
                  aria-pressed={pressed}
                  onClick={() => onRegionToggle(region)}
                  className={`min-h-[52px] shrink-0 whitespace-nowrap rounded-[4px] border px-5 text-[14px] font-medium transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text md:min-h-[48px] ${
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
            className="mt-1.5 -mx-1.5 flex max-w-[calc(100%+12px)] gap-2 overflow-x-auto overscroll-x-contain p-1.5"
          >
            {styles.map((style) => {
              const pressed = intendedQuery.styles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  data-style-chip={style}
                  aria-pressed={pressed}
                  onClick={() => onStyleToggle(style)}
                  className={`min-h-[52px] shrink-0 whitespace-nowrap rounded-[4px] border px-5 text-[14px] font-medium transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text md:min-h-[48px] ${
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
