/**
 * Opening-hours helpers. Pure functions with no imports, so they are easy to
 * unit-test and safe to use on both the server and the client.
 *
 * Hours are "HH:MM–HH:MM" (an end at or before the start means "past
 * midnight"), "Closed", or null while still to be confirmed.
 */

export type Day =
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday";

export type DayHours = { day: Day; hours: string | null };

export const DAY_ORDER: readonly Day[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const RANGE = /^(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})$/;

function toMinutes(value: string) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function hoursFor(hours: readonly DayHours[], day: Day) {
  return hours.find((row) => row.day === day)?.hours ?? null;
}

function johannesburgNow(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { weekday: pick("weekday") as Day, mins: Number(pick("hour")) * 60 + Number(pick("minute")) };
}

/** Today's date (YYYY-MM-DD) in South Africa. */
export function todayInJohannesburg(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(date);
}

/** Day of week for a YYYY-MM-DD date string (timezone independent). */
export function dayOfDate(iso: string): Day | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const index = new Date(`${iso}T12:00:00Z`).getUTCDay();
  return DAY_ORDER[index] ?? null;
}

/** True when the confirmed hours say "Closed" on that calendar date. */
export function isClosedOnDate(hours: readonly DayHours[], iso: string) {
  const day = dayOfDate(iso);
  if (!day) return false;
  const value = hoursFor(hours, day);
  return value !== null && /^closed$/i.test(value);
}

export type HoursStatus = { open: boolean; label: string };

/**
 * Live open/closed badge in Africa/Johannesburg time. Returns null while
 * today's hours have not been confirmed, so the site never guesses.
 */
export function hoursStatus(hours: readonly DayHours[], date = new Date()): HoursStatus | null {
  const { weekday, mins } = johannesburgNow(date);
  const todayIndex = DAY_ORDER.indexOf(weekday);
  if (todayIndex < 0) return null;

  // A late night that started yesterday may still be running.
  const yesterday = DAY_ORDER[(todayIndex + 6) % 7];
  const prev = hoursFor(hours, yesterday)?.match(RANGE);
  if (prev && toMinutes(prev[2]) <= toMinutes(prev[1]) && mins < toMinutes(prev[2])) {
    return { open: true, label: `Open now · until ${prev[2]}` };
  }

  const today = hoursFor(hours, weekday);
  if (!today) return null;
  const range = today.match(RANGE);
  if (range) {
    const start = toMinutes(range[1]);
    const end = toMinutes(range[2]);
    const open = end > start ? mins >= start && mins < end : mins >= start;
    if (open) return { open: true, label: `Open now · until ${range[2]}` };
    if (mins < start) return { open: false, label: `Closed now · opens today at ${range[1]}` };
  } else if (!/^closed$/i.test(today)) {
    return null;
  }

  // Closed for the rest of today: find the next open day.
  for (let step = 1; step <= 7; step++) {
    const day = DAY_ORDER[(todayIndex + step) % 7];
    const next = hoursFor(hours, day)?.match(RANGE);
    if (next) {
      const when = step === 1 ? "tomorrow" : day;
      return { open: false, label: `Closed now · opens ${when} at ${next[1]}` };
    }
  }
  return { open: false, label: "Closed now" };
}

/** schema.org openingHoursSpecification from confirmed "HH:MM–HH:MM" days only. */
export function openingHoursSpecification(hours: readonly DayHours[]) {
  return hours.flatMap((row) => {
    const match = row.hours?.match(RANGE);
    if (!match) return [];
    return [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: row.day,
        opens: match[1],
        closes: match[2],
      },
    ];
  });
}
