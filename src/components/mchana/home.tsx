import { useEffect, useId, useMemo, useState } from "react";
import { Minus, Phone, Plus, X } from "lucide-react";
import { categories, dishes, formatRand, platters, type Category, type Dish } from "@/data/menu";
import { hoursStatus, type HoursStatus } from "@/lib/hours";
import {
  BUSINESS,
  FACILITIES,
  HOURS,
  HOURS_NOTE,
  MAPS_EMBED_URL,
  MAPS_URL,
  REVIEWS_URL,
  WRITE_REVIEW_URL,
  ownerReviews,
  whatsappLink,
} from "@/lib/owner-content";
import { OrderForm, PlatterEnquiry, Receipt } from "@/components/mchana/order";
import type { Service, Ticket } from "@/components/mchana/ticket";

const FALLBACK_STATUS: HoursStatus = { open: false, label: "Mon–Sat · 08:00–19:00" };

const food = [
  {
    src: "/images/kota-takeaway.webp",
    alt: "A kota loaf filled with chips, Vienna sausages, egg and cheese in a bag on a wooden board, next to an energy drink and a Mchana coaster",
    caption: "Kota to go",
  },
  {
    src: "/images/food-wings-chips.webp",
    alt: "A tray of glazed chicken wings with chips, iced drinks and burgers on a wooden table",
    caption: "Wings and chips",
  },
  {
    src: "/images/food-sandwiches-fries.webp",
    alt: "Toasted sandwiches and copper baskets of chips on white plates, with two glasses of orange juice",
    caption: "Toasted sandwiches",
  },
  {
    src: "/images/food-wrap-skewer-fries.webp",
    alt: "A wrap and a sausage skewer on a pale green plate beside a copper basket of chips",
    caption: "Wrap and skewer",
  },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function Stars() {
  return (
    <span aria-hidden className="text-flame">
      ★
    </span>
  );
}

export function Home() {
  const [status, setStatus] = useState<HoursStatus>(FALLBACK_STATUS);
  const [filter, setFilter] = useState<Category | "All">("All");
  const [lines, setLines] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<Ticket[]>([]);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const titleId = useId();

  useEffect(() => {
    setLines(loadJson("mchana.cart.v2", {}));
    setHistory(loadJson<Ticket[]>("mchana.orders.v2", []));
    setReady(true);
    setStatus(hoursStatus(HOURS) ?? FALLBACK_STATUS);
    const timer = window.setInterval(
      () => setStatus(hoursStatus(HOURS) ?? FALLBACK_STATUS),
      30_000,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("mchana.cart.v2", JSON.stringify(lines));
  }, [lines, ready]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const visible = filter === "All" ? dishes : dishes.filter((dish) => dish.category === filter);

  const orderLines = useMemo(
    () =>
      dishes
        .filter((dish) => (lines[dish.id] ?? 0) > 0)
        .map((dish) => ({ dish, qty: lines[dish.id] ?? 0 })),
    [lines],
  );

  const count = orderLines.reduce((sum, line) => sum + line.qty, 0);
  const total = orderLines.reduce((sum, line) => sum + line.qty * line.dish.price, 0);

  function setQty(id: string, next: number) {
    setLines((current) => {
      const copy = { ...current };
      if (next <= 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  }

  function place(form: FormData) {
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const service = String(form.get("service") ?? "collection") as Service;
    const when = String(form.get("when") ?? "").trim();
    const note = String(form.get("note") ?? "").trim();
    if (!name || phone.replace(/\D/g, "").length < 10) return;
    if (orderLines.length === 0) return;

    const next: Ticket = {
      id: `MCH-${Date.now().toString().slice(-6)}`,
      at: new Date().toISOString(),
      name,
      phone,
      service,
      when,
      note,
      lines: orderLines.map(({ dish, qty }) => ({
        id: dish.id,
        name: dish.name,
        qty,
        price: dish.price,
      })),
      total,
    };

    const nextHistory = [next, ...history].slice(0, 8);
    setHistory(nextHistory);
    localStorage.setItem("mchana.orders.v2", JSON.stringify(nextHistory));
    setTicket(next);
    setLines({});
  }

  return (
    <div className="min-h-screen bg-cream pb-16 text-ink sm:pb-0">
      <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:gap-4 sm:px-8">
          <a
            href="#top"
            className="flex items-center gap-2"
            aria-label="Mchana Restaurant, back to top"
          >
            <img src="/images/logo.webp" alt="" width={311} height={316} className="h-9 w-auto" />
            <span className="display text-xl sm:text-2xl">Mchana</span>
          </a>
          <nav className="ml-auto flex items-center gap-3 text-sm font-medium sm:gap-6">
            <a href="#menu" className="hover:text-ember">
              Menu
            </a>
            <a href="#platters" className="hidden hover:text-ember sm:inline">
              Platters
            </a>
            <a href="#visit" className="hover:text-ember">
              Visit
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-full bg-ink px-4 py-2 text-cream"
            >
              Order{count > 0 ? ` · ${count}` : ""}
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-6xl lg:grid-cols-12">
          <div className="order-2 flex flex-col justify-center px-5 py-12 sm:px-8 lg:order-1 lg:col-span-6 lg:py-16 lg:pr-8">
            <p className="eyebrow text-clay">Lwandwe Street · Malamulele</p>
            <h1 className="display mt-4 text-5xl sm:text-6xl">Kotas, burgers and platters.</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-clay">
              {BUSINESS.tagline}. Order at the counter, sit outside under the shade sails, or take
              it with you.
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <Stars />
              <span className="font-medium tabular-nums">{BUSINESS.rating} on Google</span>
              <a
                href={REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-clay underline"
              >
                {BUSINESS.ratingCount} reviews
              </a>
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream"
              >
                See the menu
              </a>
              <a
                href={whatsappLink("Hi Mchana, I have a question.")}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-flame px-5 py-3 text-sm font-medium text-paper"
              >
                WhatsApp us
              </a>
              <a
                href={`tel:${BUSINESS.phoneTel}`}
                className="inline-flex items-center gap-2 rounded-full border border-ink px-5 py-3 text-sm font-medium"
              >
                <Phone className="size-4" aria-hidden />
                {BUSINESS.phoneDisplay}
              </a>
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-2 text-sm" role="status">
              <span
                className={`size-2 rounded-full ${status.open ? "bg-flame" : "bg-clay"}`}
                aria-hidden
              />
              {status.label}
              <span className="text-clay">· Sunday closed</span>
            </p>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-6">
            <img
              src="/images/hero-burger-ribs.webp"
              alt="Two burgers with bacon, cheese and sauce next to a rack of glazed ribs on a white plate"
              width={1100}
              height={825}
              fetchPriority="high"
              className="h-72 w-full object-cover sm:h-96 lg:h-full lg:min-h-[36rem]"
            />
          </div>
        </section>

        <section className="border-y border-line">
          <div className="mx-auto grid max-w-6xl sm:grid-cols-3">
            {[
              [
                "01",
                "Sit in",
                "Outdoor seating under shade sails, with benches, tables and lounge chairs.",
              ],
              ["02", "Take away", "Kotas and burgers to go. Call ahead for a bigger order."],
              ["03", "Platters", "Platters for 10, by booking. Ask on WhatsApp or call."],
            ].map(([index, title, copy]) => (
              <article
                key={title}
                className="border-line px-5 py-8 sm:px-8 sm:[&:not(:first-child)]:border-l"
              >
                <p className="eyebrow text-ember">{index}</p>
                <h2 className="display mt-3 text-3xl">{title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-clay">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="menu" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-clay">The counter</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">Menu</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-clay">
              Prices in rand, copied from the printed menu boards at the shop. Please confirm at the
              counter.
            </p>
          </div>

          <div
            className="mt-8 flex min-w-0 gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Menu categories"
          >
            {(["All", ...categories] as const).map((category) => {
              const active = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm ${
                    active ? "bg-ink text-cream" : "border border-line bg-paper text-ink"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <ul className="mt-6 divide-y divide-line border-y border-line">
            {visible.map((dish) => (
              <DishRow
                key={dish.id}
                dish={dish}
                qty={lines[dish.id] ?? 0}
                onAdd={() => setQty(dish.id, (lines[dish.id] ?? 0) + 1)}
                onDec={() => setQty(dish.id, (lines[dish.id] ?? 0) - 1)}
              />
            ))}
          </ul>

          <div className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {food.map((shot) => (
              <figure key={shot.src} className="overflow-hidden border border-line bg-paper">
                <img
                  src={shot.src}
                  alt={shot.alt}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover"
                />
                <figcaption className="px-3 py-2 text-sm text-clay">{shot.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="platters" className="border-t border-line bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="eyebrow text-clay">For a crowd</p>
                <h2 className="display mt-3 text-4xl sm:text-5xl">Platters for 10.</h2>
                <p className="mt-4 max-w-xl leading-relaxed text-clay">
                  Platters for all occasions, by booking. Prices are from Mchana's platter poster.
                  Nothing is booked until the shop replies.
                </p>
                <ul className="mt-8 divide-y divide-line border-y border-line">
                  {platters.map((platter) => (
                    <li key={platter.id} className="flex items-start gap-4 py-5">
                      <div className="min-w-0 flex-1">
                        <p className="eyebrow text-ember">{platter.serves}</p>
                        <h3 className="display mt-1 text-2xl">{platter.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-clay">{platter.detail}</p>
                      </div>
                      <p className="shrink-0 text-lg tabular-nums">{formatRand(platter.price)}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-clay">
                  Platter bookings: call {BUSINESS.platterPhoneDisplay} or {BUSINESS.phoneDisplay}.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:col-span-5 lg:grid-cols-1">
                <img
                  src="/images/platter-meat.webp"
                  alt="A round black platter of sausages, ribs and chicken pieces with a Mchana-labelled sauce pot in the middle, on a wooden table"
                  loading="lazy"
                  className="aspect-square w-full border border-line object-cover"
                />
                <img
                  src="/images/platter-menu-poster.webp"
                  alt="Mchana platter menu poster: Meat Platter for 10 R750, Itsy Bitsy for 10 R650 and Wraps Platter for 10 R520"
                  loading="lazy"
                  className="w-full border border-line object-cover"
                />
              </div>
            </div>
            <PlatterEnquiry />
          </div>
        </section>

        <section id="place" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow text-clay">The place</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">Outside, under the sails.</h2>
              <p className="mt-5 leading-relaxed text-soot">
                Mchana is on Lwandwe Street in Malamulele. Order at the counter, then sit outside
                under the shade sails. Drinks, soft-serve ice cream and slush are served from the
                same counter.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-clay">
                {FACILITIES.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="text-flame">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <img
                src="/images/slush.webp"
                alt="A red Mchana slush in a clear cup with a dome lid"
                loading="lazy"
                className="mt-8 size-32 border border-line object-cover sm:size-40"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 lg:col-span-7">
              <img
                src="/images/seating-shade-sails.webp"
                alt="Outdoor seating area under green shade sails, with wooden benches and tables, woven chairs and patterned poufs"
                loading="lazy"
                className="col-span-2 aspect-[16/10] w-full border border-line object-cover"
              />
              <img
                src="/images/counter-drinks-icecream.webp"
                alt="The Mchana counter with a drinks fridge, a soft-serve ice-cream machine and a slush machine"
                loading="lazy"
                className="aspect-[4/3] w-full border border-line object-cover"
              />
              <img
                src="/images/seating-evening-lights.webp"
                alt="The outdoor seating in the evening under string lights, with benches, poufs and stepping stones on artificial grass"
                loading="lazy"
                className="aspect-[4/3] w-full border border-line object-cover"
              />
            </div>
          </div>
        </section>

        <section id="reviews" className="border-t border-line bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
            <p className="eyebrow text-clay">What guests say</p>
            <p className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="display text-6xl tabular-nums">{BUSINESS.rating}</span>
              <Stars />
              <span className="text-clay">from {BUSINESS.ratingCount} Google reviews</span>
            </p>
            {ownerReviews.length > 0 && (
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {ownerReviews.map((review) => (
                  <li key={review.name} className="border border-line bg-cream p-5">
                    <p className="leading-relaxed">“{review.quote}”</p>
                    <p className="mt-3 text-sm text-clay">{review.name}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream"
              >
                Read the Google reviews
              </a>
              <a
                href={WRITE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-ink px-5 py-3 text-sm font-medium"
              >
                Leave a review
              </a>
            </div>
          </div>
        </section>

        <section
          id="visit"
          className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2"
        >
          <div>
            <p className="eyebrow text-clay">Find us</p>
            <h2 className="display mt-3 text-4xl sm:text-5xl">Lwandwe Street.</h2>
            <address className="mt-6 text-lg not-italic leading-relaxed">
              {BUSINESS.name}
              <br />
              {BUSINESS.streetLine}
              <br />
              {BUSINESS.area}
              <br />
              {BUSINESS.region} {BUSINESS.postalCode}
            </address>
            <p className="mt-2 text-sm text-clay">Plus code {BUSINESS.plusCode}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`tel:${BUSINESS.phoneTel}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream"
              >
                <Phone className="size-4" aria-hidden />
                {BUSINESS.phoneDisplay}
              </a>
              <a
                href={whatsappLink("Hi Mchana, I have a question.")}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-flame px-5 py-3 text-sm font-medium text-paper"
              >
                WhatsApp
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-ink px-5 py-3 text-sm font-medium"
              >
                Open in Maps
              </a>
            </div>
            <div className="mt-8 border border-line bg-paper">
              <table className="w-full text-left text-sm">
                <caption className="border-b border-line px-5 py-4 text-left">
                  <span className="display block text-2xl">Hours</span>
                  <span className="mt-1 block text-clay">Africa/Johannesburg · {status.label}</span>
                </caption>
                <tbody>
                  {[
                    ["Monday – Saturday", "08:00 – 19:00"],
                    ["Sunday", "Closed"],
                  ].map(([day, hours]) => (
                    <tr key={day} className="border-b border-line last:border-0">
                      <th scope="row" className="px-5 py-4 font-medium">
                        {day}
                      </th>
                      <td className="px-5 py-4 text-right tabular-nums text-clay">{hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-line px-5 py-3 text-xs text-clay">{HOURS_NOTE}</p>
            </div>
          </div>
          <div className="min-h-80 overflow-hidden border border-line bg-paper">
            <iframe
              title="Map showing Mchana Restaurant, Lwandwe Street, Malamulele"
              src={MAPS_EMBED_URL}
              className="h-full min-h-80 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl">
            <img
              src="/images/exterior-takeaway-sign.webp"
              alt="The street front on Lwandwe Street: a grey wall with the red Mchana's Take Away sign, a palm tree and a shade tent behind it"
              loading="lazy"
              className="h-64 w-full object-cover sm:h-96"
            />
          </div>
        </section>
      </main>

      <footer className="bg-ink px-5 py-10 text-cream sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <img
              src="/images/logo.webp"
              alt=""
              width={311}
              height={316}
              className="h-14 w-auto invert"
            />
            <div>
              <p className="display text-2xl">{BUSINESS.name}</p>
              <p className="mt-1 text-sm text-cream/80">
                {BUSINESS.streetLine}, {BUSINESS.town}, {BUSINESS.region} {BUSINESS.postalCode}
              </p>
              <p className="mt-1 text-sm text-cream/80">Mon–Sat 08:00–19:00 · Sunday closed</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <li>
              <a href={`tel:${BUSINESS.phoneTel}`} className="underline-offset-4 hover:underline">
                Call {BUSINESS.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:underline"
              >
                WhatsApp
              </a>
            </li>
            <li>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:underline"
              >
                Directions
              </a>
            </li>
            <li>
              <a
                href={BUSINESS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:underline"
              >
                TikTok {BUSINESS.tiktokHandle}
              </a>
            </li>
          </ul>
        </div>
      </footer>

      {/* Sticky Call / WhatsApp bar, phones only. */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-cream/95 p-2 backdrop-blur-md sm:hidden">
        <a
          href={`tel:${BUSINESS.phoneTel}`}
          className="flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-medium text-cream"
        >
          <Phone className="size-4" aria-hidden />
          Call
        </a>
        <a
          href={whatsappLink("Hi Mchana, I have a question.")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center rounded-full bg-flame px-4 py-3 text-sm font-medium text-paper"
        >
          WhatsApp
        </a>
      </div>

      {count > 0 && !open && (
        <div className="fixed inset-x-3 bottom-[4.25rem] z-40 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-96">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-between gap-4 rounded-card bg-ink px-5 py-3 text-left text-cream shadow-lg"
          >
            <span>
              <span className="block text-sm text-cream/80">
                {count} {count === 1 ? "item" : "items"} on the order
              </span>
              <span className="display mt-1 block text-3xl tabular-nums">{formatRand(total)}</span>
            </span>
            <span className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink">
              Review
            </span>
          </button>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            className="absolute inset-0 bg-ink/50"
            aria-label="Close order"
            onClick={() => setOpen(false)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 id={titleId} className="display text-3xl">
                {ticket ? "Ready to send" : "Your order"}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-11 place-items-center rounded-full border border-line"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {ticket ? (
                <Receipt ticket={ticket} onAnother={() => setTicket(null)} />
              ) : (
                <OrderForm orderLines={orderLines} total={total} onQty={setQty} onPlace={place} />
              )}
              {history.length > 0 && !ticket && (
                <div className="mt-10 border-t border-line pt-6">
                  <h3 className="text-sm font-medium">Earlier on this phone</h3>
                  <ul className="mt-3 space-y-3">
                    {history.slice(0, 3).map((past) => (
                      <li key={past.id} className="text-sm text-clay">
                        <span className="font-medium text-ink">{past.id}</span>
                        {" · "}
                        {formatRand(past.total)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function DishRow({
  dish,
  qty,
  onAdd,
  onDec,
}: {
  dish: Dish;
  qty: number;
  onAdd: () => void;
  onDec: () => void;
}) {
  return (
    <li className="flex items-center gap-4 py-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h3 className="display text-2xl">{dish.name}</h3>
          <span className="mb-1 hidden flex-1 border-b border-dotted border-line sm:block" />
          <span className="hidden tabular-nums sm:inline">{formatRand(dish.price)}</span>
        </div>
        <p className="mt-1 text-sm text-clay">{dish.detail}</p>
        <p className="mt-1 text-sm tabular-nums sm:hidden">{formatRand(dish.price)}</p>
      </div>
      {qty === 0 ? (
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add ${dish.name}`}
          className="shrink-0 rounded-full border border-ink px-4 py-2 text-sm font-medium"
        >
          Add
        </button>
      ) : (
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onDec}
            className="grid size-11 place-items-center rounded-full border border-line"
            aria-label={`Remove one ${dish.name}`}
          >
            <Minus className="size-4" />
          </button>
          <span className="w-6 text-center tabular-nums">{qty}</span>
          <button
            type="button"
            onClick={onAdd}
            className="grid size-11 place-items-center rounded-full bg-ink text-cream"
            aria-label={`Add another ${dish.name}`}
          >
            <Plus className="size-4" />
          </button>
        </div>
      )}
    </li>
  );
}
