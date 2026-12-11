import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { formatRand, type Dish } from "@/data/menu";

export const PHONE_DISPLAY = "072 582 6310";
export const PHONE_TEL = "+27725826310";

export type Service = "collection" | "sit-in" | "delivery";

export type Ticket = {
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

export const serviceLabel: Record<Service, string> = {
  collection: "Collection · Lwandwe Street",
  "sit-in": "Sit-in",
  delivery: "Delivery · Malamulele",
};

export const tables = [
  {
    name: "Family braai",
    feeds: "6–10 people",
    from: "From R520",
    detail: "Two chickens off the coals, pap, chakalaka, and kotas for whoever wants bread.",
  },
  {
    name: "Stokvel table",
    feeds: "15–25 people",
    from: "From R1 400",
    detail: "Mixed grill, pap, chakalaka and a pot of noodles. Ask the day before so the meat is in.",
  },
  {
    name: "A full day",
    feeds: "40 and up",
    from: "Quoted",
    detail: "Funerals, birthdays, church. Send the headcount. The kitchen says yes, or names another day.",
  },
];

export const field = "mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 font-normal";

export function whatsappHref(ticket: Ticket) {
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

export function FunctionAsk() {
  const [pack, setPack] = useState(tables[0].name);
  const [error, setError] = useState("");

  return (
    <form
      className="mt-8 grid gap-4 border border-line bg-paper p-5 sm:grid-cols-2 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const name = String(form.get("name") ?? "").trim();
        const phone = String(form.get("phone") ?? "").trim();
        const when = String(form.get("when") ?? "").trim();
        const heads = String(form.get("heads") ?? "").trim();
        const note = String(form.get("note") ?? "").trim();
        if (!name || phone.replace(/\D/g, "").length < 10 || !when || !heads) {
          setError("Name, phone, date and a headcount — so the shop can answer properly.");
          return;
        }
        setError("");
        const body = [
          "Mchana function",
          `Table: ${pack}`,
          `Name: ${name}`,
          `Phone: ${phone}`,
          `When: ${when}`,
          `People: ${heads}`,
          note ? `Note: ${note}` : "",
          "",
          "Please confirm if you can take this.",
        ]
          .filter(Boolean)
          .join("\n");
        const link = document.createElement("a");
        link.href = `https://wa.me/27725826310?text=${encodeURIComponent(body)}`;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.click();
      }}
    >
      <div className="sm:col-span-2">
        <h3 className="display text-3xl">Ask on WhatsApp</h3>
        <p className="mt-2 text-sm text-clay">The message goes to the shop. They quote before they buy meat.</p>
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium">Which table</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {tables.map((table) => (
            <label
              key={table.name}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm ${
                pack === table.name ? "bg-ink text-cream" : "border border-line"
              }`}
            >
              <input
                type="radio"
                name="pack"
                value={table.name}
                checked={pack === table.name}
                onChange={() => setPack(table.name)}
                className="sr-only"
                suppressHydrationWarning
              />
              {table.name}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="text-sm font-medium">
        Name
        <input name="name" required autoComplete="name" suppressHydrationWarning className={field} />
      </label>
      <label className="text-sm font-medium">
        Phone
        <input
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="072 000 0000"
          suppressHydrationWarning
          className={field}
        />
      </label>
      <label className="text-sm font-medium">
        Date
        <input name="when" required placeholder="Saturday 20 December" suppressHydrationWarning className={field} />
      </label>
      <label className="text-sm font-medium">
        People
        <input name="heads" required inputMode="numeric" placeholder="20" suppressHydrationWarning className={field} />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Note
        <textarea
          name="note"
          rows={2}
          placeholder="No pork, extra pap, where in Malamulele"
          suppressHydrationWarning
          className={field}
        />
      </label>
      {error && (
        <p className="text-sm text-ember sm:col-span-2" role="alert">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream">
          Send the request
        </button>
      </div>
    </form>
  );
}

export function OrderForm({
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
              <input
                type="radio"
                name="service"
                value={value}
                checked={service === value}
                onChange={() => setService(value)}
                suppressHydrationWarning
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm font-medium">
        Name
        <input name="name" required autoComplete="name" suppressHydrationWarning className={field} />
      </label>
      <label className="block text-sm font-medium">
        Phone
        <input
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="072 000 0000"
          suppressHydrationWarning
          className={field}
        />
      </label>
      {service === "delivery" && (
        <label className="block text-sm font-medium">
          Street in Malamulele
          <input name="street" required autoComplete="street-address" suppressHydrationWarning className={field} />
        </label>
      )}
      <label className="block text-sm font-medium">
        When
        <input name="when" placeholder="Now, or a time" suppressHydrationWarning className={field} />
      </label>
      <label className="block text-sm font-medium">
        Note
        <textarea
          name="note"
          rows={3}
          placeholder="Extra atchar, no onion, flavour of the cold drink"
          suppressHydrationWarning
          className={field}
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

export function Receipt({ ticket, onAnother }: { ticket: Ticket; onAnother: () => void }) {
  return (
    <div>
      <p className="eyebrow text-ember">{ticket.id}</p>
      <p className="mt-3 text-lg leading-relaxed">
        {ticket.name}, this list is ready to send. The shop confirms before they cook.
      </p>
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
