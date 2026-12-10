import { describe, it, expect } from "vitest";
import { isTimeInPast, RESERVATION_TIMES } from "./reservation";

// local times, like the visitor's browser
const at = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min);

describe("isTimeInPast", () => {
  const now = at(2026, 12, 10, 19, 15);

  it("allows every time when no date is picked yet", () => {
    expect(RESERVATION_TIMES.some((t) => isTimeInPast(t, null, now))).toBe(false);
  });

  it("blocks today's times that have passed, allows later ones", () => {
    const today = at(2026, 12, 10);
    expect(isTimeInPast("18:00", today, now)).toBe(true);
    expect(isTimeInPast("19:00", today, now)).toBe(true);
    expect(isTimeInPast("19:30", today, now)).toBe(false);
    expect(isTimeInPast("22:00", today, now)).toBe(false);
  });

  it("blocks a time that is exactly now", () => {
    expect(isTimeInPast("19:15", at(2026, 12, 10), now)).toBe(true);
  });

  it("allows every time on another day", () => {
    const tomorrow = at(2026, 12, 11);
    expect(RESERVATION_TIMES.some((t) => isTimeInPast(t, tomorrow, now))).toBe(false);
  });

  it("compares the whole date, not only the day of the month", () => {
    expect(isTimeInPast("18:00", at(2026, 11, 10), now)).toBe(false); // a month earlier
    expect(isTimeInPast("18:00", at(2025, 12, 10), now)).toBe(false); // a year earlier
  });

  it("blocks everything late in the evening", () => {
    const late = at(2026, 12, 10, 23, 0);
    expect(RESERVATION_TIMES.every((t) => isTimeInPast(t, at(2026, 12, 10), late))).toBe(true);
  });
});
