"use client";

import { useEffect, useId, useMemo, useReducer, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/button";
import {
  MAX_DAYS,
  MAX_DESTINATIONS,
  MAX_TOTAL_DAYS,
  MIN_DAYS,
  PLANNER_STORAGE_KEY,
  addStop,
  canDecrementDays,
  canIncrementDays,
  decrementStopDays,
  getPlannerSummary,
  isPlannerValid,
  incrementStopDays,
  moveStop,
  removeStop,
  totalDays,
  type MoveDirection,
  type PlannerCatalogDestination,
  type PlannerOperationResult,
  type PlannerStops,
} from "@/lib/planner";
import {
  readPersistedPlanner,
  writePersistedPlanner,
  type StorageLike,
} from "@/lib/planner-storage";

interface PlannerProps {
  catalog: readonly PlannerCatalogDestination[];
}

interface PlannerUiState {
  stops: PlannerStops;
  error: string | null;
}

type PlannerAction =
  | { type: "restore"; stops: PlannerStops }
  | { type: "add"; destinationId: string }
  | { type: "remove"; index: number }
  | { type: "increase"; index: number }
  | { type: "decrease"; index: number }
  | { type: "move"; index: number; direction: MoveDirection };

type StopControl =
  | "toggle"
  | "minus"
  | "plus"
  | "move-up"
  | "move-down"
  | "remove";

type FocusIntent =
  | { destinationId: string; control: StopControl }
  | "add"
  | null;

const INITIAL_STATE: PlannerUiState = { stops: [], error: null };

function createReducer(catalog: readonly PlannerCatalogDestination[]) {
  return (state: PlannerUiState, action: PlannerAction): PlannerUiState => {
    let result: PlannerOperationResult;
    switch (action.type) {
      case "restore":
        return { stops: action.stops, error: null };
      case "add":
        result = addStop(state.stops, action.destinationId, catalog);
        break;
      case "remove":
        result = removeStop(state.stops, action.index);
        break;
      case "increase":
        result = incrementStopDays(state.stops, action.index);
        break;
      case "decrease":
        result = decrementStopDays(state.stops, action.index);
        break;
      case "move":
        result = moveStop(state.stops, action.index, action.direction);
        break;
    }
    return result.error
      ? { stops: state.stops, error: result.error }
      : { stops: result.stops, error: null };
  };
}

const fallbackControls: Record<StopControl, readonly StopControl[]> = {
  toggle: ["minus", "plus", "move-up", "move-down", "remove"],
  minus: ["plus", "toggle", "move-up", "move-down", "remove"],
  plus: ["minus", "toggle", "move-up", "move-down", "remove"],
  "move-up": ["move-down", "minus", "toggle", "remove"],
  "move-down": ["move-up", "minus", "toggle", "remove"],
  remove: ["minus", "toggle", "move-up", "move-down"],
};

export function Planner({ catalog }: PlannerProps) {
  const reducer = useMemo(() => createReducer(catalog), [catalog]);
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const [selectedId, setSelectedId] = useState(catalog[0]?.id ?? "");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [saveStatus, setSaveStatus] = useState("");
  const [restorationMessage, setRestorationMessage] = useState<string | null>(null);

  const focusIntentRef = useRef<FocusIntent>(null);
  const panelIdPrefix = useId();
  const summary = getPlannerSummary(state.stops);
  const itinerary = state.stops.map((stop) => stop.destinationId);

  const destinationById = useMemo(
    () => new Map(catalog.map((destination) => [destination.id, destination])),
    [catalog],
  );

  // Restore persisted state only after mount so server HTML and first client
  // render are both deterministically empty.
  useEffect(() => {
    let storage: StorageLike | null = null;
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
    if (!storage) {
      setStorageAvailable(false);
      setSaveStatus("Saved for this session only");
      setRestorationMessage(
        "Browser storage is unavailable; your itinerary will be saved for this session only.",
      );
      setHydrated(true);
      return;
    }
    const result = readPersistedPlanner(storage, PLANNER_STORAGE_KEY, catalog);
    if (result.status === "restored") {
      dispatch({ type: "restore", stops: result.stops });
      setSaveStatus("Saved in this browser");
    } else if (result.status === "invalid") {
      setRestorationMessage(result.message);
    } else if (result.status === "unavailable") {
      setStorageAvailable(false);
      setSaveStatus("Saved for this session only");
      setRestorationMessage(result.message);
    }
    setHydrated(true);
  }, [catalog]);

  // The persistence effect is gated on hydration, so the initial empty state
  // can never overwrite valid saved data before restoration completes.
  useEffect(() => {
    if (!hydrated || !isPlannerValid(state.stops, catalog)) return;
    if (!storageAvailable) {
      setSaveStatus("Saved for this session only");
      return;
    }
    let storage: StorageLike | null = null;
    try {
      storage = window.localStorage;
    } catch {
      storage = null;
    }
    const saved = storage
      ? writePersistedPlanner(storage, PLANNER_STORAGE_KEY, state.stops, catalog)
      : false;
    if (saved) {
      setSaveStatus("Saved in this browser");
    } else {
      setStorageAvailable(false);
      setSaveStatus("Saved for this session only");
    }
  }, [catalog, hydrated, state.stops, storageAvailable]);

  // Keep focus on a logical control after editing, removing or reordering.
  useEffect(() => {
    const intent = focusIntentRef.current;
    if (!intent) return;
    focusIntentRef.current = null;
    const focusAdd = () => {
      document.querySelector<HTMLElement>("[data-planner-add]")?.focus();
    };
    if (intent === "add") {
      focusAdd();
      return;
    }
    const card = document.querySelector<HTMLElement>(
      `[data-planner-stop="${intent.destinationId}"]`,
    );
    if (!card) {
      focusAdd();
      return;
    }
    for (const control of [intent.control, ...fallbackControls[intent.control]]) {
      const element = card.querySelector<HTMLElement>(`[data-stop-control="${control}"]`);
      if (
        element &&
        !element.hasAttribute("disabled") &&
        element.getClientRects().length > 0
      ) {
        element.focus();
        return;
      }
    }
    focusAdd();
  }, [state.stops]);

  const handleAdd = () => {
    if (!selectedId) return;
    const preview = addStop(state.stops, selectedId, catalog);
    if (preview.error) {
      dispatch({ type: "add", destinationId: selectedId });
      return;
    }
    focusIntentRef.current = { destinationId: selectedId, control: "toggle" };
    setExpandedId(selectedId);
    dispatch({ type: "add", destinationId: selectedId });
    const nextAvailable = catalog.find(
      (destination) =>
        destination.id !== selectedId &&
        !state.stops.some((stop) => stop.destinationId === destination.id),
    );
    if (nextAvailable) setSelectedId(nextAvailable.id);
  };

  const handleRemove = (index: number) => {
    const removed = state.stops[index];
    const neighbour = state.stops[index + 1] ?? state.stops[index - 1];
    focusIntentRef.current = neighbour
      ? { destinationId: neighbour.destinationId, control: "toggle" }
      : "add";
    setExpandedId(neighbour?.destinationId ?? null);
    dispatch({ type: "remove", index });
    if (!neighbour && removed) setSelectedId(removed.destinationId);
  };

  const handleMove = (index: number, direction: MoveDirection) => {
    const moved = state.stops[index];
    if (!moved) return;
    focusIntentRef.current = {
      destinationId: moved.destinationId,
      control: direction === -1 ? "move-up" : "move-down",
    };
    setExpandedId(moved.destinationId);
    dispatch({ type: "move", index, direction });
  };

  const handleDays = (index: number, direction: 1 | -1) => {
    const stop = state.stops[index];
    if (!stop) return;
    focusIntentRef.current = {
      destinationId: stop.destinationId,
      control: direction === 1 ? "plus" : "minus",
    };
    setExpandedId(stop.destinationId);
    dispatch({ type: direction === 1 ? "increase" : "decrease", index });
  };

  return (
    <div className="grid gap-10 md:grid-cols-12 md:items-start md:gap-8 lg:gap-12">
      <div className="min-w-0 pb-[300px] md:col-span-7 md:pb-0 lg:col-span-8">
        <section aria-labelledby="add-destination-heading" className="rounded-[12px] border border-charcoal/15 bg-sand/60 p-6 md:p-8">
          <p className="eyebrow text-gold-text">Begin</p>
          <h2 id="add-destination-heading" className="font-editorial mt-3 text-[28px] leading-[1.15] text-charcoal md:text-[32px]">
            Add a destination
          </h2>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label htmlFor="planner-destination-select" className="block text-[13px] font-medium text-charcoal">
                Choose a destination
              </label>
              <select
                id="planner-destination-select"
                data-planner-add
                value={selectedId}
                onChange={(event) => setSelectedId(event.target.value)}
                className="mt-2 min-h-[52px] w-full rounded-[4px] border border-charcoal/25 bg-white/80 px-4 text-[15px] text-charcoal hover:border-charcoal/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text md:min-h-[48px]"
              >
                {catalog.map((destination) => (
                  <option key={destination.id} value={destination.id}>
                    {destination.name}, {destination.country}
                    {itinerary.includes(destination.id) ? " (already added)" : ""}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              data-planner-add-button
              onClick={handleAdd}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-[4px] bg-charcoal px-7 text-[15px] font-medium text-ivory transition-colors duration-200 hover:bg-midnight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none md:min-h-[48px]"
            >
              Add destination
            </button>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            Up to {MAX_DESTINATIONS} destinations, {MIN_DAYS}–{MAX_DAYS} days each and {MAX_TOTAL_DAYS} days in total. New stops start at two days.
          </p>
          <p
            data-planner-error
            role="status"
            aria-live="polite"
            className={`mt-3 text-[13px] leading-relaxed text-error ${state.error ? "" : "sr-only"}`}
          >
            {state.error ?? ""}
          </p>
        </section>

        {restorationMessage ? (
          <p
            data-restoration-message
            role="status"
            aria-live="polite"
            className="mt-4 rounded-[4px] border border-gold-text/30 bg-sand/80 px-4 py-3 text-[13px] leading-relaxed text-charcoal"
          >
            {restorationMessage}
          </p>
        ) : null}

        <section aria-labelledby="timeline-heading" className="mt-12 md:mt-16">
          <div className="flex items-baseline justify-between gap-4 border-b border-charcoal/15 pb-4">
            <h2 id="timeline-heading" className="font-editorial text-[32px] leading-[1.1] text-charcoal md:text-[40px]">
              Your days
            </h2>
            <p className="eyebrow text-gold-text">
              {summary.destinationCount} {summary.destinationCount === 1 ? "stop" : "stops"}
            </p>
          </div>

          {state.stops.length === 0 ? (
            <div
              data-planner-empty
              className="mt-8 rounded-[12px] border border-dashed border-charcoal/25 px-6 py-14 text-center"
            >
              <p className="font-editorial text-[28px] leading-[1.15] text-charcoal md:text-[34px]">
                Add a destination to begin.
              </p>
              <p className="mx-auto mt-3 max-w-[46ch] text-[14px] leading-relaxed text-muted">
                Choose a place above to start shaping the rhythm of your journey. Nothing is
                submitted until you speak with a concierge.
              </p>
            </div>
          ) : (
            <ol className="mt-8 space-y-4 md:space-y-5" data-planner-timeline>
              {state.stops.map((stop, index) => {
                const destination = destinationById.get(stop.destinationId);
                const name = destination?.name ?? stop.destinationId;
                const country = destination?.country ?? "";
                const expanded = expandedId === stop.destinationId;
                const panelId = `${panelIdPrefix}-${stop.destinationId}`;
                const minusDisabled = !canDecrementDays(state.stops, index);
                const plusDisabled = !canIncrementDays(state.stops, index);
                const limitNotes: string[] = [];
                if (stop.days <= MIN_DAYS) limitNotes.push(`Minimum ${MIN_DAYS} day.`);
                if (stop.days >= MAX_DAYS) limitNotes.push(`Maximum ${MAX_DAYS} days per stay.`);
                if (plusDisabled && totalDays(state.stops) >= MAX_TOTAL_DAYS) {
                  limitNotes.push(`${MAX_TOTAL_DAYS}-day itinerary maximum reached.`);
                }
                const limitNote = limitNotes.length > 0 ? limitNotes.join(" ") : null;

                return (
                  <li
                    key={stop.destinationId}
                    data-planner-stop={stop.destinationId}
                    data-stop-index={index}
                    className="rounded-[12px] border border-charcoal/15 bg-ivory p-5 shadow-[0_2px_16px_rgba(28,32,31,0.04)] md:p-6"
                  >
                    <div className="flex items-start gap-4 md:hidden">
                      <span className="eyebrow pt-1 text-gold-text">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="min-w-0 flex-1">
                        <button
                          type="button"
                          data-stop-control="toggle"
                          aria-expanded={expanded}
                          aria-controls={panelId}
                          onClick={() => setExpandedId(expanded ? null : stop.destinationId)}
                          className="flex min-h-[52px] w-full items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text"
                        >
                          <span className="font-editorial text-[24px] leading-[1.15] text-charcoal">
                            {name}, {country}
                          </span>
                          <span className="flex shrink-0 items-center gap-2 text-[13px] font-medium text-muted">
                            {stop.days} {stop.days === 1 ? "day" : "days"}
                            <svg
                              viewBox="0 0 16 16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.25"
                              aria-hidden="true"
                              className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
                            >
                              <path d="M3 6 L8 11 L13 6" />
                            </svg>
                          </span>
                        </button>
                      </h3>
                    </div>

                    <div className="hidden items-start justify-between gap-4 md:flex">
                      <div>
                        <p className="eyebrow text-gold-text">
                          Stop {String(index + 1).padStart(2, "0")} · {name}, {country}
                        </p>
                        <p className="mt-2 text-[13px] leading-relaxed text-muted">
                          {stop.days} {stop.days === 1 ? "day" : "days"} in {name} — adjust the stay or change the order at any time.
                        </p>
                      </div>
                      <span className="font-editorial text-[40px] leading-none text-charcoal/60" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div
                      id={panelId}
                      className={`${expanded ? "block" : "hidden md:block"} mt-5 border-t border-charcoal/10 pt-5`}
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center rounded-[4px] border border-charcoal/25 bg-white/70">
                          <button
                            type="button"
                            data-stop-control="minus"
                            aria-label={`Decrease days for ${name}`}
                            disabled={minusDisabled}
                            onClick={() => handleDays(index, -1)}
                            className="inline-flex min-h-[52px] min-w-[48px] items-center justify-center rounded-l-[4px] md:min-h-[48px] text-[20px] text-charcoal transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                          >
                            <span aria-hidden="true">−</span>
                          </button>
                          <span
                            data-stop-days
                            className="min-w-[68px] px-2 text-center text-[15px] font-medium text-charcoal"
                          >
                            {stop.days} {stop.days === 1 ? "day" : "days"}
                          </span>
                          <button
                            type="button"
                            data-stop-control="plus"
                            aria-label={`Increase days for ${name}`}
                            disabled={plusDisabled}
                            onClick={() => handleDays(index, 1)}
                            className="inline-flex min-h-[52px] min-w-[48px] items-center justify-center rounded-r-[4px] md:min-h-[48px] text-[20px] text-charcoal transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                          >
                            <span aria-hidden="true">+</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            data-stop-control="move-up"
                            disabled={index === 0}
                            onClick={() => handleMove(index, -1)}
                            className="inline-flex min-h-[52px] items-center rounded-[4px] border border-charcoal/25 px-4 md:min-h-[48px] text-[13px] font-medium text-charcoal transition-colors hover:border-charcoal/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                          >
                            Move up<span className="sr-only"> {name}</span>
                          </button>
                          <button
                            type="button"
                            data-stop-control="move-down"
                            disabled={index === state.stops.length - 1}
                            onClick={() => handleMove(index, 1)}
                            className="inline-flex min-h-[52px] items-center rounded-[4px] border border-charcoal/25 px-4 md:min-h-[48px] text-[13px] font-medium text-charcoal transition-colors hover:border-charcoal/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                          >
                            Move down<span className="sr-only"> {name}</span>
                          </button>
                          <button
                            type="button"
                            data-stop-control="remove"
                            onClick={() => handleRemove(index)}
                            className="inline-flex min-h-[52px] items-center rounded-[4px] border border-error/40 px-4 md:min-h-[48px] text-[13px] font-medium text-error transition-colors hover:bg-error/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text motion-reduce:transition-none"
                          >
                            Remove<span className="sr-only"> {name}</span>
                          </button>
                        </div>
                      </div>
                      {limitNote ? (
                        <p data-limit-note className="mt-3 text-[12px] leading-relaxed text-muted">{limitNote}</p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>

      <aside
        aria-labelledby="planner-summary-heading"
        data-planner-summary-card
        className="planner-summary-card fixed inset-x-0 bottom-0 z-40 border-t border-champagne/30 bg-midnight px-5 pt-4 text-ivory shadow-[0_-12px_40px_rgba(11,34,43,0.28)] md:col-span-5 md:static md:z-auto md:self-start md:rounded-[12px] md:border md:p-8 md:shadow-none lg:col-span-4 lg:sticky lg:top-28"
      >
        <div className="mx-auto max-w-[1280px] md:mx-0">
          <div className="flex items-baseline justify-between gap-3">
            <p id="planner-summary-heading" className="eyebrow text-champagne">
              Your journey
            </p>
            <p
              data-save-status
              role="status"
              aria-live="polite"
              className="text-[11px] tracking-[0.06em] text-ivory/80"
            >
              {saveStatus}
            </p>
          </div>

          <p
            data-planner-summary
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="font-editorial mt-2 text-[22px] leading-[1.2] text-ivory md:mt-5 md:text-[30px]"
          >
            {summary.text}
          </p>

          <div className="mt-4 hidden border-t border-ivory/15 pt-5 md:block">
            {state.stops.length === 0 ? (
              <p className="text-[13px] leading-relaxed text-ivory/80">
                No stops yet. Add a destination to see the pace of your journey here.
              </p>
            ) : (
              <ol className="space-y-2">
                {state.stops.map((stop, index) => {
                  const name = destinationById.get(stop.destinationId)?.name ?? stop.destinationId;
                  return (
                    <li
                      key={stop.destinationId}
                      className="flex items-baseline justify-between gap-4 text-[13px] text-ivory/85"
                    >
                      <span>
                        {String(index + 1).padStart(2, "0")} · {name}
                      </span>
                      <span className="shrink-0">
                        {stop.days} {stop.days === 1 ? "day" : "days"}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="mt-4 md:mt-6">
            {state.stops.length > 0 ? (
              <ButtonLink
                href="/concierge"
                variant="champagne"
                arrow
                data-planner-cta
                className="w-full"
              >
                Request concierge
              </ButtonLink>
            ) : (
              <Button
                type="button"
                variant="champagne"
                disabled
                aria-disabled="true"
                data-planner-cta
                className="w-full"
              >
                Request concierge
              </Button>
            )}
            <p
              data-planner-disclosure
              className="mt-2 text-[12px] leading-relaxed text-ivory/80"
            >
              Request concierge opens the demo inquiry form. Your planner stays in this browser;
              no itinerary is sent automatically and no personal information is added to the URL.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
