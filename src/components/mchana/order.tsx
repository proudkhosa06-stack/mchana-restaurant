import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { formatRand, platters, type Dish } from "@/data/menu";
import { BUSINESS, whatsappLink } from "@/lib/owner-content";
import {
  orderWhatsappHref,
  serviceLabel,
  type Service,
  type Ticket,
} from "@/components/mchana/ticket";

const field = "mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 font-normal";

/** Platter enquiry. The send button is a normal link, so no pop-up is ever opened from code. */
export function PlatterEnquiry() {
  const [pack, setPack] = useState(platters[0].name);
  const [values, setValues] = useState({ name: "", phone: "", when: "", note: "" });
  const [error, setError] = useState("");

  const complete =
    values.name.trim() !== "" &&
    values.phone.replace(/\D/g, "").length >= 10 &&
    values.when.trim() !== "";

  const href = whatsappLink(
    [
      "Mchana platter enquiry",
      `Platter: ${pack}`,
      `Name: ${values.name.trim()}`,
      `Phone: ${values.phone.trim()}`,
      `Date needed: ${values.when.trim()}`,
      values.note.trim() ? `Note: ${values.note.trim()}` : "",
      "",
      "Please confirm if you can take this.",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  const set = (key: keyof typeof values) => (event: { target: { value: string } }) => {
    setError("");
    setValues((current) => ({ ...current, [key]: event.target.value }));
  };

  return (
    <form
      className="mt-8 grid gap-4 border border-line bg-paper p-5 sm:grid-cols-2 sm:p-6"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="sm:col-span-2">
        <h3 className="display text-3xl">Ask about a platter</h3>
        <p className="mt-2 text-sm text-clay">
          Opens WhatsApp with your message ready to send. Nothing is booked until the shop replies.
        </p>
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium">Which platter</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {platters.map((platter) => (
            <label
              key={platter.id}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm ${
                pack === platter.name ? "bg-ink text-cream" : "border border-line"
              }`}
            >
              <input
                type="radio"
                name="pack"
                value={platter.name}
                checked={pack === platter.name}
                onChange={() => setPack(platter.name)}
                className="sr-only"
                suppressHydrationWarning
              />
              {platter.name}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="text-sm font-medium">
        Name
        <input
          name="name"
          required
          autoComplete="name"
          value={values.name}
          onChange={set("name")}
          suppressHydrationWarning
          className={field}
        />
      </label>
      <label className="text-sm font-medium">
        Phone
        <input
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="072 000 0000"
          value={values.phone}
          onChange={set("phone")}
          suppressHydrationWarning
          className={field}
        />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Date needed
        <input
          name="when"
          required
          placeholder="Saturday 20 December"
          value={values.when}
          onChange={set("when")}
          suppressHydrationWarning
          className={field}
        />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Note (optional)
        <textarea
          name="note"
          rows={2}
          placeholder="Collection time, allergies, anything else"
          value={values.note}
          onChange={set("note")}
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
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!complete}
          onClick={(event) => {
            if (!complete) {
              event.preventDefault();
              setError(
                "Add your name, a phone number and the date, so the shop can answer properly.",
              );
            }
          }}
          className={`inline-block rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream ${
            complete ? "" : "opacity-60"
          }`}
        >
          Send on WhatsApp
        </a>
        <a
          href={`tel:${BUSINESS.platterPhoneTel}`}
          className="ml-3 inline-block rounded-full border border-ink px-5 py-3 text-sm font-medium"
        >
          Or call {BUSINESS.platterPhoneDisplay}
        </a>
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
        Nothing on the order yet. Add a kota or a burger, then come back here.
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
        if (!name || phone.replace(/\D/g, "").length < 10) {
          setError("Name and a real phone number, so the shop can call you back.");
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
        <input
          name="name"
          required
          autoComplete="name"
          suppressHydrationWarning
          className={field}
        />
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
      <label className="block text-sm font-medium">
        When
        <input
          name="when"
          placeholder="Now, or a time"
          suppressHydrationWarning
          className={field}
        />
      </label>
      <label className="block text-sm font-medium">
        Note
        <textarea
          name="note"
          rows={3}
          placeholder="No onion, extra sauce, anything else"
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
        Nothing is paid here. You send the list to the shop on WhatsApp, they confirm, and you pay
        at the shop.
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
        href={orderWhatsappHref(ticket)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 block rounded-full bg-ink px-5 py-3 text-center font-medium text-cream"
      >
        Send to the shop on WhatsApp
      </a>
      <a
        href={`tel:${BUSINESS.phoneTel}`}
        className="mt-3 block rounded-full border border-ink px-5 py-3 text-center font-medium"
      >
        Or call {BUSINESS.phoneDisplay}
      </a>
      <button type="button" onClick={onAnother} className="mt-4 w-full py-2 text-sm text-clay">
        Start another order
      </button>
    </div>
  );
}
