import { formatRand } from "@/data/menu";
import { whatsappLink } from "@/lib/owner-content";

export type Service = "collection" | "sit-in";

export type Ticket = {
  id: string;
  at: string;
  name: string;
  phone: string;
  service: Service;
  when: string;
  note: string;
  lines: { id: string; name: string; qty: number; price: number }[];
  total: number;
};

export const serviceLabel: Record<Service, string> = {
  collection: "Collection · Lwandwe Street",
  "sit-in": "Sit-in",
};

export function orderWhatsappHref(ticket: Ticket) {
  const body = [
    "Mchana order",
    ticket.id,
    `Name: ${ticket.name}`,
    `Phone: ${ticket.phone}`,
    `How: ${serviceLabel[ticket.service]}`,
    `When: ${ticket.when || "As soon as you can"}`,
    "",
    ...ticket.lines.map(
      (line) => `${line.qty} × ${line.name} — ${formatRand(line.price * line.qty)}`,
    ),
    "",
    `Total: ${formatRand(ticket.total)}`,
    ticket.note ? `Note: ${ticket.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return whatsappLink(body);
}
