import { useEffect, useId, useMemo, useState } from "react";
import { Minus, Phone, Plus, X } from "lucide-react";
import { categories, dishes, featured, formatRand, type Category, type Dish } from "@/data/menu";
import { shopStatus, type ShopStatus } from "@/lib/shop-status";
import { FunctionAsk } from "@/components/mchana/order";

const PHONE_DISPLAY = "072 582 6310";
const PHONE_TEL = "+27725826310";
const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=Mchana+Restaurant+Lwandwe+Street+Malamulele";

type Service = "collection" | "sit-in" | "delivery";

type Ticket = {
  id: string;
  at: string;
  name: string;
  phone: string;
  service: Service;
  street: string;
  when: string;
  note: string;
  lines: { id: string; name: string; qty: number; price: number }[];
  total: number;
};

const serviceLabel: Record<Service, string> = {
  collection: "Collection · Lwandwe Street",
  "sit-in": "Sit-in",
  delivery: "Delivery · Malamulele",
};

const shots: Record<string, { src: string; alt: string }> = {
  "kota-classic": {
    src: "/food/kota.jpg",
    alt: "A kota loaf filled with chips, russian sausage, cheese, egg and atchar",
  },
  quarter: {
    src: "/food/braai.jpg",
    alt: "Flame-grilled chicken and boerewors over coals, with pap and chakalaka",
  },
  "noodles-chicken": {
    src: "/food/noodles.jpg",
    alt: "Steaming egg noodles with chicken and vegetables in an enamel bowl",
  },
  stew: {
    src: "/food/pap.jpg",
    alt: "Pap, beef stew, leafy greens and boerewors on an enamel plate",
  },
};

function whatsappHref(ticket: Ticket) {
  const body = [
    "Mchana order",
    ticket.id,
    `Name: ${ticket.name}`,
    `Phone: ${ticket.phone}`,
    `How: ${serviceLabel[ticket.service]}`,
    ticket.service === "delivery" ? `Street: ${ticket.street}` : "",
    `When: ${ticket.when || "As soon as you can"}`,
    "",
    ...ticket.lines.map((line) => `${line.qty} × ${line.name} — ${formatRand(line.price * line.qty)}`),
    "",
    `Total: ${formatRand(ticket.total)}`,
    ticket.note ? `Note: ${ticket.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/27725826310?text=${encodeURIComponent(body)}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function Home() {
  const [status, setStatus] = useState<ShopStatus>({ open: false, label: "Mon–Sat · 08:00–19:00" });
  const [filter, setFilter] = useState<Category | "All">("All");
  const [lines, setLines] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<Ticket[]>([]);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const titleId = useId();

  useEffect(() => {
    setLines(loadJson("mchana.cart.v1", {}));
    setHistory(loadJson<Ticket[]>("mchana.orders.v1", []));
    setReady(true);
    setStatus(shopStatus());
    const timer = window.setInterval(() => setStatus(shopStatus()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("mchana.cart.v1", JSON.stringify(lines));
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
    const street = String(form.get("street") ?? "").trim();
    const when = String(form.get("when") ?? "").trim();
    const note = String(form.get("note") ?? "").trim();
    if (!name || phone.replace(/\D/g, "").length < 10) return;
    if (service === "delivery" && street.length < 3) return;
    if (orderLines.length === 0) return;

    const next: Ticket = {
      id: `MCH-${Date.now().toString().slice(-6)}`,
      at: new Date().toISOString(),
      name,
      phone,
      service,
      street,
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
    localStorage.setItem("mchana.orders.v1", JSON.stringify(nextHistory));
    setTicket(next);
    setLines({});
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3 sm:px-8">
          <a href="#top" className="display text-2xl">
            Mchana
          </a>
          <nav className="ml-auto flex items-center gap-4 text-sm font-medium sm:gap-6">
            <a href="#menu" className="hover:text-ember">
              Menu
            </a>
            <a href="#story" className="hover:text-ember">
              Story
            </a>
            <a href="#visit" className="hover:text-ember">
              Visit
            </a>
            <button type="button" onClick={() => setOpen(true)} className="rounded-full bg-ink px-4 py-2 text-cream">
              Order{count > 0 ? ` · ${count}` : ""}
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-6xl lg:grid-cols-12">
          <div className="order-2 flex flex-col justify-center px-5 py-12 sm:px-8 lg:order-1 lg:col-span-6 lg:py-16 lg:pr-8">
            <p className="eyebrow text-clay">Lwandwe Street · Malamulele</p>
            <h1 className="display mt-4 text-5xl sm:text-6xl">Bread, coals, and noodles.</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-clay">
              Avuxeni. Kota, chisa nyama and noodles from the home shop on Lwandwe Street.
              Sit down, take the bag, or send the order through. The kitchen stays open when the power goes.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#menu" className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream">
                See the menu
              </a>
              <a
                href={`tel:${PHONE_TEL}`}
                className="inline-flex items-center gap-2 rounded-full border border-ink px-5 py-3 text-sm font-medium"
              >
                <Phone className="size-4" aria-hidden />
                {PHONE_DISPLAY}
              </a>
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-2 text-sm" role="status">
              <span className={`size-2 rounded-full ${status.open ? "bg-flame" : "bg-clay"}`} aria-hidden />
              {status.label}
              <span className="text-clay">· open through load shedding · Sunday rests</span>
            </p>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-6">
            <img
              src="/food/table.jpg"
              alt="Kota on brown paper beside a charcoal braai of chicken and boerewors"
              className="h-72 w-full object-cover sm:h-96 lg:h-full lg:min-h-[36rem]"
            />
          </div>
        </section>

        <section className="border-y border-line">
          <div className="mx-auto grid max-w-6xl sm:grid-cols-3">
            {[
              ["01", "Sit in", "A few tables. Order at the counter, stay as long as the plate lasts."],
              ["02", "Take away", "Kota in the hand, chicken in the bag. Call ahead if the table is big."],
              ["03", "Send it", "Delivery around Malamulele. A second counter if Lwandwe is the long way."],
            ].map(([index, title, copy]) => (
              <article key={title} className="border-line px-5 py-8 sm:px-8 sm:[&:not(:first-child)]:border-l">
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
              <h2 className="display mt-3 text-4xl sm:text-5xl">House menu</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-clay">
              Prices in rand, as the kitchen plates them. Large orders and functions — call first so the
              coals are ready.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((dish) => (
              <figure key={dish.id} className="overflow-hidden border border-line bg-paper">
                {shots[dish.id] && (
                  <img src={shots[dish.id].src} alt={shots[dish.id].alt} className="aspect-[4/3] w-full object-cover" />
                )}
                <figcaption className="flex items-baseline justify-between gap-3 px-4 py-3">
                  <span className="font-medium">{dish.name}</span>
                  <span className="tabular-nums text-sm">{formatRand(dish.price)}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-10 flex min-w-0 gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Menu categories">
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
        </section>

        <section id="story" className="border-t border-line bg-paper">
          <div className="mx-auto grid max-w-6xl lg:grid-cols-2">
            <img
              src="/food/room.jpg"
              alt="The sit-down room: wooden tables, a service counter and warm pendant lights"
              className="h-80 w-full object-cover lg:h-full lg:min-h-[32rem]"
            />
            <div className="flex flex-col justify-center px-5 py-12 sm:px-10">
              <p className="eyebrow text-clay">The shop</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">A home shop, not a chain.</h2>
              <div className="mt-6 space-y-4 text-base leading-relaxed text-soot">
                <p>
                  Mchana runs from Lwandwe Street, B1, Malamulele. The kitchen is built for the way the
                  town already eats: a kota assembled to order, meat that met the coals, and noodles that
                  leave while they are hot.
                </p>
                <p>
                  Most of the room is young Malamulele — sit-in when there is a chair, take-away when there
                  isn’t. If you are across town, the shop delivers. There is a second counter in Malamulele;
                  call and they will tell you which one is closer.
                </p>
                <p>
                  Doors open at 08:00, Monday to Saturday, and stay open through load shedding until 19:00.
                  Sunday the shop rests.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="functions" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
            <div className="max-w-xl">
              <p className="eyebrow text-clay">For a crowd</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">Tell the kitchen the headcount.</h2>
              <p className="mt-4 leading-relaxed text-clay">
                Stokvels, birthdays, funerals. Guide prices only. Nothing is booked until the shop replies.
              </p>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {[
                ["Family braai", "6–10 people", "From R520", "Two chickens, pap, chakalaka, and kotas."],
                ["Stokvel table", "15–25 people", "From R1 400", "Mixed grill, pap, chakalaka and noodles."],
                ["A full day", "40 and up", "Quoted", "Send the headcount. The kitchen says yes, or names another day."],
              ].map(([name, feeds, from, detail]) => (
                <article key={name} className="flex flex-col border border-line bg-paper p-6">
                  <p className="eyebrow text-ember">{feeds}</p>
                  <h3 className="display mt-3 text-3xl">{name}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-clay">{detail}</p>
                  <p className="mt-6 text-sm font-medium tabular-nums">{from}</p>
                </article>
              ))}
            </div>
            <FunctionAsk />
          </div>
        </section>

        <section id="visit" className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-clay">Find the fire</p>
            <h2 className="display mt-3 text-4xl sm:text-5xl">Lwandwe Street.</h2>
            <address className="mt-6 text-lg not-italic leading-relaxed">
              Mchana Restaurant
              <br />
              Lwandwe Street, B1
              <br />
              Malamulele, Limpopo
              <br />
              0982
            </address>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`tel:${PHONE_TEL}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream"
              >
                <Phone className="size-4" aria-hidden />
                {PHONE_DISPLAY}
              </a>
              <a
                href={MAP_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-ink px-5 py-3 text-sm font-medium"
              >
                Open in Maps
              </a>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-clay">
              Birthdays, stokvels, church functions — say the headcount when you call. The kitchen will tell
              you if it can take the day.
            </p>
          </div>
          <div className="border border-line bg-paper">
            <table className="w-full text-left text-sm">
              <caption className="border-b border-line px-5 py-4 text-left">
                <span className="display block text-2xl">Hours</span>
                <span className="mt-1 block text-clay">Africa/Johannesburg · {status.label}</span>
              </caption>
              <tbody>
                {[
                  ["Monday – Saturday", "08:00 – 19:00"],
                  ["Load shedding", "The kitchen stays open"],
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
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="display text-2xl">Mchana</p>
          <p className="text-sm text-clay">Lwandwe Street, Malamulele · {PHONE_DISPLAY}</p>
        </div>
      </footer>

      {count > 0 && !open && (
        <div className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-between gap-4 rounded-card bg-ink px-5 py-4 text-left text-cream"
          >
            <span>
              <span className="block text-sm text-cream/80">
                {count} {count === 1 ? "plate" : "plates"} on the order
              </span>
              <span className="display mt-1 block text-3xl tabular-nums">{formatRand(total)}</span>
            </span>
            <span className="rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink">Review</span>
          </button>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50">
          <button type="button" className="absolute inset-0 bg-ink/50" aria-label="Close order" onClick={() => setOpen(false)} />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 id={titleId} className="display text-3xl">
                {ticket ? "Sent to you" : "Your order"}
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
                        {" · "}
                        {serviceLabel[past.service]}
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
        <p className="mt-1 tabular-nums text-sm sm:hidden">{formatRand(dish.price)}</p>
      </div>
      {qty === 0 ? (
        <button type="button" onClick={onAdd} className="shrink-0 rounded-full border border-ink px-4 py-2 text-sm font-medium">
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

function OrderForm({
  orderLines,
  total,
  onQty,
  onPlace,
}: {
  orderLines: { dish: Dish; qty: number }[];
  total: number;
  onQty: (id: string, next: number) => void;
  onPlace: (form: FormData) => void;
}) {
  const [service, setService] = useState<Service>("collection");
  const [error, setError] = useState("");

  if (orderLines.length === 0) {
    return (
      <p className="text-clay">
        Nothing on the order yet. Add a kota, a quarter or a plate of noodles, then come back here.
      </p>
    );
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const name = String(form.get("name") ?? "").trim();
        const phone = String(form.get("phone") ?? "").trim();
        const street = String(form.get("street") ?? "").trim();
        if (!name || phone.replace(/\D/g, "").length < 10) {
          setError("Name and a real phone number, so the shop can call you back.");
          return;
        }
        if (service === "delivery" && street.length < 3) {
          setError("For delivery, write the street.");
          return;
        }
        setError("");
        onPlace(form);
      }}
    >
      <ul className="space-y-3">
        {orderLines.map(({ dish, qty }) => (
          <li key={dish.id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{dish.name}</p>
              <p className="text-sm tabular-nums text-clay">
                {qty} × {formatRand(dish.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQty(dish.id, qty - 1)}
              className="grid size-11 place-items-center rounded-full border border-line"
              aria-label={`Remove one ${dish.name}`}
            >
              <Minus className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onQty(dish.id, qty + 1)}
              className="grid size-11 place-items-center rounded-full border border-line"
              aria-label={`Add another ${dish.name}`}
            >
              <Plus className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <p className="flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-sm text-clay">To pay at the shop</span>
        <span className="display text-3xl tabular-nums">{formatRand(total)}</span>
      </p>
      <fieldset>
        <legend className="text-sm font-medium">How do you want it?</legend>
        <div className="mt-3 grid gap-2">
          {(
            [
              ["collection", "Collection at Lwandwe Street"],
              ["sit-in", "Sit in"],
              ["delivery", "Delivery in Malamulele"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 ${
                service === value ? "border-ink bg-cream" : "border-line"
              }`}
            >
              <input type="radio" name="service" value={value} checked={service === value} onChange={() => setService(value)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm font-medium">
        Name
        <input name="name" required autoComplete="name" className="mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 font-normal" />
      </label>
      <label className="block text-sm font-medium">
        Phone
        <input
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="072 000 0000"
          className="mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 font-normal"
        />
      </label>
      {service === "delivery" && (
        <label className="block text-sm font-medium">
          Street in Malamulele
          <input name="street" required autoComplete="street-address" className="mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 font-normal" />
        </label>
      )}
      <label className="block text-sm font-medium">
        When
        <input name="when" placeholder="Now, or a time" className="mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 font-normal" />
      </label>
      <label className="block text-sm font-medium">
        Note
        <textarea
          name="note"
          rows={3}
          placeholder="Extra atchar, no onion, flavour of the cold drink"
          className="mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 font-normal"
        />
      </label>
      {error && (
        <p className="text-sm text-ember" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="w-full rounded-full bg-ink px-5 py-3 font-medium text-cream">
        Prepare WhatsApp order
      </button>
      <p className="text-sm leading-relaxed text-clay">
        Nothing is paid here. You send the list to the shop on WhatsApp, they confirm, and you pay when the
        food is ready.
      </p>
    </form>
  );
}

function Receipt({ ticket, onAnother }: { ticket: Ticket; onAnother: () => void }) {
  return (
    <div>
      <p className="eyebrow text-ember">{ticket.id}</p>
      <p className="mt-3 text-lg leading-relaxed">{ticket.name}, this list is ready to send. The shop confirms before they cook.</p>
      <ul className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
        {ticket.lines.map((line) => (
          <li key={line.id} className="flex justify-between gap-3">
            <span>
              {line.qty} × {line.name}
            </span>
            <span className="tabular-nums">{formatRand(line.price * line.qty)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex justify-between border-t border-line pt-4">
        <span>Total</span>
        <span className="display text-3xl tabular-nums">{formatRand(ticket.total)}</span>
      </p>
      <dl className="mt-6 space-y-2 text-sm text-clay">
        <div className="flex justify-between gap-4">
          <dt>How</dt>
          <dd className="text-right text-ink">{serviceLabel[ticket.service]}</dd>
        </div>
        {ticket.street && (
          <div className="flex justify-between gap-4">
            <dt>Street</dt>
            <dd className="text-right text-ink">{ticket.street}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>Phone</dt>
          <dd className="text-right text-ink">{ticket.phone}</dd>
        </div>
        {ticket.note && (
          <div className="flex justify-between gap-4">
            <dt>Note</dt>
            <dd className="text-right text-ink">{ticket.note}</dd>
          </div>
        )}
      </dl>
      <a
        href={whatsappHref(ticket)}
        target="_blank"
        rel="noreferrer"
        className="mt-8 block rounded-full bg-ink px-5 py-3 text-center font-medium text-cream"
      >
        Send to the shop on WhatsApp
      </a>
      <a href={`tel:${PHONE_TEL}`} className="mt-3 block rounded-full border border-ink px-5 py-3 text-center font-medium">
        Or call {PHONE_DISPLAY}
      </a>
      <button type="button" onClick={onAnother} className="mt-4 w-full py-2 text-sm text-clay">
        Start another order
      </button>
    </div>
  );
}
