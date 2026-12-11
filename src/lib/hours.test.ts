import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dayOfDate,
  hoursStatus,
  isClosedOnDate,
  openingHoursSpecification,
  type DayHours,
} from "./hours.ts";

// Mchana Restaurant, Google Maps: Mon–Sat 08:00–19:00, Sunday closed.
const HOURS: DayHours[] = [
  { day: "Monday", hours: "08:00–19:00" },
  { day: "Tuesday", hours: "08:00–19:00" },
  { day: "Wednesday", hours: "08:00–19:00" },
  { day: "Thursday", hours: "08:00–19:00" },
  { day: "Friday", hours: "08:00–19:00" },
  { day: "Saturday", hours: "08:00–19:00" },
  { day: "Sunday", hours: "Closed" },
];

// South Africa is UTC+2 all year, so 12:00 SAST = 10:00Z.
const at = (iso: string) => new Date(iso);

test("open during trading hours", () => {
  // Friday 11 Dec 2026, 12:00 SAST
  assert.deepEqual(hoursStatus(HOURS, at("2026-12-11T10:00:00Z")), {
    open: true,
    label: "Open now · until 19:00",
  });
});

test("closed before opening, shows today's opening time", () => {
  // Tuesday 15 Dec 2026, 07:00 SAST
  assert.deepEqual(hoursStatus(HOURS, at("2026-12-15T05:00:00Z")), {
    open: false,
    label: "Closed now · opens today at 08:00",
  });
});

test("closed after closing, opens tomorrow", () => {
  // Wednesday 16 Dec 2026, 19:30 SAST
  assert.deepEqual(hoursStatus(HOURS, at("2026-12-16T17:30:00Z")), {
    open: false,
    label: "Closed now · opens tomorrow at 08:00",
  });
});

test("closing time is exclusive and opening time is inclusive", () => {
  assert.equal(hoursStatus(HOURS, at("2026-12-11T17:00:00Z"))?.open, false); // 19:00 Fri
  assert.equal(hoursStatus(HOURS, at("2026-12-11T06:00:00Z"))?.open, true); // 08:00 Fri
});

test("Saturday evening: closed, next opening is Monday", () => {
  // Saturday 12 Dec 2026, 20:00 SAST
  assert.deepEqual(hoursStatus(HOURS, at("2026-12-12T18:00:00Z")), {
    open: false,
    label: "Closed now · opens Monday at 08:00",
  });
});

test("Sunday is closed all day and opens Monday", () => {
  // Sunday 13 Dec 2026, 12:00 SAST
  assert.deepEqual(hoursStatus(HOURS, at("2026-12-13T10:00:00Z")), {
    open: false,
    label: "Closed now · opens tomorrow at 08:00",
  });
});

test("unconfirmed hours never produce a badge", () => {
  assert.equal(hoursStatus([{ day: "Friday", hours: null }], at("2026-12-11T10:00:00Z")), null);
});

test("dayOfDate and isClosedOnDate", () => {
  assert.equal(dayOfDate("2026-12-13"), "Sunday");
  assert.equal(isClosedOnDate(HOURS, "2026-12-13"), true);
  assert.equal(isClosedOnDate(HOURS, "2026-12-14"), false);
});

test("structured data lists only confirmed days", () => {
  const spec = openingHoursSpecification(HOURS);
  assert.equal(spec.length, 6);
  assert.deepEqual(spec[0], {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: "Monday",
    opens: "08:00",
    closes: "19:00",
  });
  assert.ok(!spec.some((row) => row.dayOfWeek === "Sunday"));
});
