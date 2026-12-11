import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/mchana/home";
import { openingHoursSpecification } from "@/lib/hours";
import { BUSINESS, HOURS, MAPS_URL, REVIEWS_URL } from "@/lib/owner-content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": `${BUSINESS.publicUrl}/#restaurant`,
  name: BUSINESS.name,
  url: BUSINESS.publicUrl,
  image: [
    `${BUSINESS.publicUrl}/og.jpg`,
    `${BUSINESS.publicUrl}/images/exterior-takeaway-sign.webp`,
  ],
  logo: `${BUSINESS.publicUrl}/images/logo.webp`,
  description:
    "Kotas, burgers and platters on Lwandwe Street, Malamulele. Outdoor seating, take-away, platters for 10 by booking.",
  servesCuisine: ["South African", "Kota", "Burgers", "Platters"],
  telephone: BUSINESS.phoneTel,
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: BUSINESS.phoneTel,
      contactType: "customer service",
      areaServed: "ZA",
    },
    {
      "@type": "ContactPoint",
      telephone: BUSINESS.platterPhoneTel,
      contactType: "platter bookings",
      areaServed: "ZA",
    },
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: BUSINESS.streetLine,
    addressLocality: BUSINESS.town,
    addressRegion: BUSINESS.region,
    postalCode: BUSINESS.postalCode,
    addressCountry: BUSINESS.country,
  },
  geo: { "@type": "GeoCoordinates", latitude: BUSINESS.lat, longitude: BUSINESS.lng },
  hasMap: MAPS_URL,
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: BUSINESS.rating,
    reviewCount: BUSINESS.ratingCount,
    bestRating: 5,
  },
  openingHoursSpecification: openingHoursSpecification(HOURS),
  amenityFeature: [
    { "@type": "LocationFeatureSpecification", name: "Outdoor seating", value: true },
    { "@type": "LocationFeatureSpecification", name: "Takeaway", value: true },
    {
      "@type": "LocationFeatureSpecification",
      name: "Wheelchair accessible entrance",
      value: true,
    },
  ],
  sameAs: [BUSINESS.tiktok, REVIEWS_URL],
};

export const Route = createFileRoute("/")({
  head: () => ({
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  }),
  component: Home,
});
