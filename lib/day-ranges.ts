/**
 * Cumulative day-range labels for an ordered list of stays (M4.5A).
 *
 * Each stop occupies `duration` consecutive days after the previous stop:
 * durations [2, 3] yield "Days 1–2" and "Days 3–5". A single-day stop is
 * labelled "Day N". Durations must be positive integers; anything else is a
 * programming error and throws rather than being clamped.
 */
export interface DayRange {
  startDay: number;
  endDay: number;
  duration: number;
  label: string;
}

export function cumulativeDayRanges(durations: readonly number[]): DayRange[] {
  let cursor = 0;
  return durations.map((duration) => {
    if (!Number.isInteger(duration) || duration < 1) {
      throw new RangeError(`Stay duration must be a positive integer, received ${duration}.`);
    }
    const startDay = cursor + 1;
    const endDay = cursor + duration;
    cursor = endDay;
    return {
      startDay,
      endDay,
      duration,
      label: startDay === endDay ? `Day ${startDay}` : `Days ${startDay}–${endDay}`,
    };
  });
}
