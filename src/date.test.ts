import { describe, expect, it } from "vitest";
import {
  CHILE_TIME_ZONE,
  chileToday,
  formatChileDate,
  formatChileDateTime,
  formatChileTime,
  getChileDateParts,
  toChileISODate,
} from "./date.js";

// 2026-12-04 is a Friday. Chile observes summer time (UTC-3) in December
// and winter time (UTC-4) in July.
const SUMMER = "2026-12-04T17:05:09Z"; // 14:05:09 in Santiago
const LATE_NIGHT = "2026-12-05T02:30:00Z"; // still Dec 4, 23:30 in Santiago
const WINTER = "2026-07-15T03:30:00Z"; // Jul 14, 23:30 in Santiago (UTC-4)

describe("getChileDateParts", () => {
  it("converts an instant to Santiago calendar fields", () => {
    expect(getChileDateParts(SUMMER)).toEqual({
      year: 2026,
      month: 12,
      day: 4,
      hour: 14,
      minute: 5,
      second: 9,
      weekday: 5,
    });
  });

  it("keeps the Chilean day when UTC has already moved on", () => {
    expect(getChileDateParts(LATE_NIGHT)).toMatchObject({ day: 4, hour: 23, minute: 30 });
    expect(getChileDateParts(WINTER)).toMatchObject({ month: 7, day: 14, hour: 23 });
  });

  it("uses a 00–23 clock (midnight is 0, not 24)", () => {
    expect(getChileDateParts("2026-12-04T03:00:00Z")).toMatchObject({ day: 4, hour: 0 });
  });

  it("accepts Date objects and epoch milliseconds", () => {
    const date = new Date(SUMMER);
    expect(getChileDateParts(date)).toEqual(getChileDateParts(date.getTime()));
  });

  it("returns undefined for nullish or invalid input", () => {
    expect(getChileDateParts(null)).toBeUndefined();
    expect(getChileDateParts(undefined)).toBeUndefined();
    expect(getChileDateParts("")).toBeUndefined();
    expect(getChileDateParts("not a date")).toBeUndefined();
    expect(getChileDateParts(Number.NaN)).toBeUndefined();
  });
});

describe("formatChileDate", () => {
  it("formats each style", () => {
    expect(formatChileDate(SUMMER)).toBe("04-12-2026");
    expect(formatChileDate(SUMMER, "short")).toBe("04-12-2026");
    expect(formatChileDate(SUMMER, "medium")).toBe("4 dic 2026");
    expect(formatChileDate(SUMMER, "long")).toBe("4 de diciembre de 2026");
    expect(formatChileDate(SUMMER, "full")).toBe("viernes, 4 de diciembre de 2026");
  });

  it("formats the Chilean day, not the UTC day", () => {
    expect(formatChileDate(LATE_NIGHT)).toBe("04-12-2026");
    expect(formatChileDate(WINTER, "full")).toBe("martes, 14 de julio de 2026");
  });

  it("returns an empty string for nullish or invalid input", () => {
    expect(formatChileDate(null)).toBe("");
    expect(formatChileDate("garbage", "long")).toBe("");
  });
});

describe("formatChileTime", () => {
  it("formats a 24-hour clock", () => {
    expect(formatChileTime(SUMMER)).toBe("14:05");
    expect(formatChileTime(SUMMER, { seconds: true })).toBe("14:05:09");
    expect(formatChileTime("2026-12-04T03:00:00Z")).toBe("00:00");
  });

  it("returns an empty string for invalid input", () => {
    expect(formatChileTime(undefined)).toBe("");
  });
});

describe("formatChileDateTime", () => {
  it("joins date and time", () => {
    expect(formatChileDateTime(SUMMER)).toBe("04-12-2026 14:05");
    expect(formatChileDateTime(SUMMER, "long")).toBe("4 de diciembre de 2026, 14:05");
    expect(formatChileDateTime(LATE_NIGHT, "medium")).toBe("4 dic 2026, 23:30");
  });

  it("returns an empty string for invalid input", () => {
    expect(formatChileDateTime(null)).toBe("");
  });
});

describe("toChileISODate / chileToday", () => {
  it("returns the Chilean calendar date as YYYY-MM-DD", () => {
    expect(toChileISODate(LATE_NIGHT)).toBe("2026-12-04");
    expect(toChileISODate("2026-01-01T12:00:00Z")).toBe("2026-01-01");
    expect(toChileISODate(null)).toBe("");
  });

  it("gives today's date in Chile for a given instant", () => {
    expect(chileToday(LATE_NIGHT)).toBe("2026-12-04");
    expect(chileToday()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("names the time zone", () => {
    expect(CHILE_TIME_ZONE).toBe("America/Santiago");
  });
});
