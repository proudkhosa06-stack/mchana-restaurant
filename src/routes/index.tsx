import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/mchana/home";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Mchana Restaurant",
  servesCuisine: ["South African", "Kota", "Chisa nyama", "Noodles"],
  telephone: "+27725826310",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Lwandwe Street, B1",
    addressLocality: "Malamulele",
    addressRegion: "Limpopo",
    postalCode: "0982",
    addressCountry: "ZA",
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "08:00",
    closes: "19:00",
  },
};

export const Route = createFileRoute("/")({
  head: () => ({
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  }),
  component: Home,
});
