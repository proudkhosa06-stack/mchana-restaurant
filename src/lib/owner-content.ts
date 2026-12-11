/**
 * Everything the owner may want to change lives in this file (plus the menu in
 * src/data/menu.ts). Every value below was read from Mchana Restaurant's own
 * Google Maps listing (11 Dec 2026), its printed menu boards, or its own
 * posters. Anything we could not verify is listed in OWNER_CONTENT_CHECKLIST.md
 * instead of being shown on the site.
 */
import type { DayHours } from "./hours";

export const BUSINESS = {
  name: "Mchana Restaurant",
  short: "Mchana",
  tagline: "We love good food",
  /** Placeholder until the owner's own domain is set. Also update src/lib/og/site.json. */
  publicUrl: "https://mchanarestuarant.grok.me",
  streetLine: "Lwandwe Street B1",
  area: "Malamulele SP (Malamulele-B)",
  town: "Malamulele",
  region: "Limpopo",
  postalCode: "0982",
  country: "ZA",
  plusCode: "XPX3+9V",
  lat: -23.0015738,
  lng: 30.7047424,
  /** Main number (Google Maps listing and every poster). */
  phoneDisplay: "072 582 6310",
  phoneTel: "+27725826310",
  /** Second number printed on the platter posters ("Bookings"). */
  platterPhoneDisplay: "069 401 1730",
  platterPhoneTel: "+27694011730",
  /** Number used for wa.me links (country code, no +). Confirm it is on WhatsApp. */
  phoneWa: "27725826310",
  email: "",
  tiktok: "https://www.tiktok.com/@mchana2_0982",
  tiktokHandle: "@mchana2_0982",
  facebook: "",
  instagram: "",
  placeId: "ChIJJZX4sa-xxR4RB2ZbgyJoBck",
  rating: 4.7,
  ratingCount: 113,
  ratingSource: "Google Maps, 11 Dec 2026",
} as const;

/** Google Maps opening hours. Sunday is closed. */
export const HOURS: DayHours[] = [
  { day: "Monday", hours: "08:00–19:00" },
  { day: "Tuesday", hours: "08:00–19:00" },
  { day: "Wednesday", hours: "08:00–19:00" },
  { day: "Thursday", hours: "08:00–19:00" },
  { day: "Friday", hours: "08:00–19:00" },
  { day: "Saturday", hours: "08:00–19:00" },
  { day: "Sunday", hours: "Closed" },
];

export const HOURS_NOTE = "Public-holiday hours can differ (Google flags 16 December). Call ahead.";

export const FACILITIES = [
  "Outdoor seating under shade sails",
  "Sit-in and take-away",
  "Wheelchair-accessible entrance and parking",
] as const;

export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${BUSINESS.lat},${BUSINESS.lng}&query_place_id=${BUSINESS.placeId}`;
export const MAPS_EMBED_URL = `https://www.google.com/maps?q=${BUSINESS.lat},${BUSINESS.lng}&z=17&output=embed`;
export const REVIEWS_URL = `https://search.google.com/local/reviews?placeid=${BUSINESS.placeId}`;
export const WRITE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${BUSINESS.placeId}`;

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${BUSINESS.phoneWa}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Owner-approved quotes only (word for word, with permission). Empty until then. */
export const ownerReviews: { quote: string; name: string }[] = [];
