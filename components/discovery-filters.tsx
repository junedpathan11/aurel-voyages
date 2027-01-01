"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  buildDiscoveryHref,
  canonicalizeDiscoveryQuery,
  normalizeDiscoveryQuery,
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
 * behind rapid typing/clicking. Each intent (a push we issue, a Clear
 * activation, or a browser back/forward) takes the next sequence number.
 * A server response is classified by sequence, never by historical URL
 * membership alone: only the latest issued href (or the latest external
 * target) confirms state; responses for superseded intents are obsolete
 * and must not overwrite newer input or cancel its pending debounce.
 * Clear filters is an explicit reset intent: activating either Clear link
 * (results header or empty state) synchronously cancels any pending
 * debounced search and adopts the empty query, without waiting for the
 * server response — so a slow Clear response can never let the debounce
 * resurrect the pre-clear query, even when the cleared URL was issued
 * earlier in the session.
 */
export function DiscoveryFilters({ query, regions, styles }: DiscoveryFiltersProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(query.q);
  const [intendedQuery, setIntendedQuery] = useState<DiscoveryQuery>(() => cloneQuery(query));

  const intendedQueryRef = useRef<DiscoveryQuery>(cloneQuery(query));
  const syncedHrefRef = useRef(buildDiscoveryHref(query));
  const lastPushedHrefRef = useRef<string | null>(null);
  const intentSeqRef = useRef(0);
  const latestIssuedRef = useRef<{ href: string; seq: number } | null>(null);
  // Href -> sequence of the intent that issued it. Only used to recognise
  // obsolete responses (issuedSeq < latest intent); external navigation is
  // never classified by membership in this map.
  const issuedSeqByHrefRef = useRef<Map<string, number>>(new Map());
  const expectedExternalHrefRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const catalogRef = useRef({ regions, styles });
  catalogRef.current = { regions, styles };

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
    // Canonicalize with the database-derived catalog ordering BEFORE URL
    // generation and identity bookkeeping, so the href we issue, record
    // and later compare against the server-normalized prop are the same
    // string (e.g. Asia,Europe — never click-order Europe,Asia).
    const canonical = canonicalizeDiscoveryQuery(
      next,
      catalogRef.current.regions,
      catalogRef.current.styles,
    );
    applyIntended(canonical);
    const href = buildDiscoveryHref(canonical);
    if (href === lastPushedHrefRef.current) return;
    intentSeqRef.current += 1;
    const seq = intentSeqRef.current;
    lastPushedHrefRef.current = href;
    latestIssuedRef.current = { href, seq };
    const issued = issuedSeqByHrefRef.current;
    issued.set(href, seq);
    // Bound the obsolete-response memory to recent intents.
    while (issued.size > 50) {
      const oldest = issued.keys().next().value;
      if (oldest === undefined) break;
      issued.delete(oldest);
    }
    // Our push supersedes any not-yet-confirmed external target.
    expectedExternalHrefRef.current = null;
    router.push(href, { scroll: false });
  };

  // Adopt an external navigation target (Clear filters, same-page anchors,
  // browser back/forward) synchronously at activation time: supersede all
  // earlier intents, cancel any pending debounced search, and reset the
  // intended query/input to the target — no server round-trip required.
  const adoptExternalIntent = (adoptedInput: DiscoveryQuery) => {
    const adopted = canonicalizeDiscoveryQuery(
      adoptedInput,
      catalogRef.current.regions,
      catalogRef.current.styles,
    );
    intentSeqRef.current += 1;
    const href = buildDiscoveryHref(adopted);
    expectedExternalHrefRef.current = href;
    cancelPendingSearch();
    applyIntended(cloneQuery(adopted));
    setSearchText(adopted.q);
    lastPushedHrefRef.current = href;
  };

  // Browser back/forward: the URL has already changed when popstate fires,
  // so adopt it as the latest external intent immediately (cancelling any
  // pending debounced search) instead of chasing the lagging server prop.
  useEffect(() => {
    const onPopState = () => {
      const adopted = normalizeDiscoveryQuery(
        new URLSearchParams(window.location.search),
        catalogRef.current.regions,
        catalogRef.current.styles,
      );
      adoptExternalIntent(adopted);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // adoptExternalIntent only touches refs/setters and is re-created each
    // render; the listener intentionally binds once using catalogRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Same-page anchor activations (both Clear filters links — results header
  // and empty state — and the nav Destinations link) are external intents.
  // Capture-phase handling adopts the target synchronously on activation,
  // before the debounced search could fire or the (possibly slow) Clear
  // response could arrive. Modified clicks (new tab/window) are left alone.
  useEffect(() => {
    const onClickCapture = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) return;
      const hrefAttr = anchor.getAttribute("href");
      if (!hrefAttr || !hrefAttr.startsWith("/destinations")) return;
      let url: URL;
      try {
        url = new URL(anchor.href);
      } catch {
        return;
      }
      if (url.pathname !== "/destinations") return;
      adoptExternalIntent(
        normalizeDiscoveryQuery(
          url.searchParams,
          catalogRef.current.regions,
          catalogRef.current.styles,
        ),
      );
    };
    document.addEventListener("click", onClickCapture, true);
    return () => document.removeEventListener("click", onClickCapture, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => cancelPendingSearch();
  }, []);

  // Reconcile with server-rendered URL state, classified by intent sequence:
  // confirmations of the latest intent never overwrite newer input or
  // cancel its pending debounce; obsolete responses are ignored; only a
  // genuinely unsignalled external navigation is adopted wholesale.
  useEffect(() => {
    const propHref = buildDiscoveryHref(query);
    if (propHref === syncedHrefRef.current) {
      if (expectedExternalHrefRef.current === propHref) {
        expectedExternalHrefRef.current = null;
      }
      return;
    }

    // Confirmation of the latest external intent (Clear / back / forward /
    // same-page anchor), already adopted synchronously at activation. The
    // cleared/adopted URL may have been issued earlier in the session —
    // sequence and activation, not historical membership, decide this.
    if (expectedExternalHrefRef.current === propHref) {
      expectedExternalHrefRef.current = null;
      syncedHrefRef.current = propHref;
      return;
    }

    const latestSeq = intentSeqRef.current;

    // Confirmation of the latest navigation we issued. The user may be
    // ahead of it (typing); never overwrite that or cancel its debounce.
    if (
      latestIssuedRef.current?.href === propHref &&
      latestIssuedRef.current.seq === latestSeq
    ) {
      syncedHrefRef.current = propHref;
      return;
    }

    // Obsolete response for a superseded intent: ignore it entirely so it
    // cannot override the latest intended state.
    const issuedSeq = issuedSeqByHrefRef.current.get(propHref);
    if (issuedSeq !== undefined && issuedSeq < latestSeq) {
      syncedHrefRef.current = propHref;
      return;
    }

    // Unsignalled external navigation: supersede pending work and adopt.
    intentSeqRef.current += 1;
    cancelPendingSearch();
    syncedHrefRef.current = propHref;
    lastPushedHrefRef.current = propHref;
    latestIssuedRef.current = { href: propHref, seq: intentSeqRef.current };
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
