const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function johannesburgParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const weekday = (parts.find((part) => part.type === "weekday")?.value ?? "Sun").slice(0, 3);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  const day = days.indexOf(weekday as (typeof days)[number]);

  return { day: day < 0 ? 0 : day, mins: hour * 60 + minute };
}

export type ShopStatus = {
  open: boolean;
  label: string;
};

/** Monday–Saturday, 08:00–19:00 SAST, including load shedding. Sunday rests. */
export function shopStatus(date = new Date()): ShopStatus {
  const { day, mins } = johannesburgParts(date);
  const weekday = day >= 1 && day <= 6;
  const inHours = mins >= 8 * 60 && mins < 19 * 60;
  const open = weekday && inHours;

  if (open) return { open: true, label: "Open now · until 19:00" };
  if (day === 0 || (day === 6 && mins >= 19 * 60)) return { open: false, label: "Closed · Monday 08:00" };
  if (mins >= 19 * 60) return { open: false, label: "Closed · tomorrow 08:00" };
  return { open: false, label: "Closed · opens 08:00" };
}
