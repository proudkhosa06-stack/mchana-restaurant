# Owner content checklist: Mchana Restaurant

Everything the owner can change lives in two files:
[`src/lib/owner-content.ts`](src/lib/owner-content.ts) (business details, hours,
links) and [`src/data/menu.ts`](src/data/menu.ts) (kotas, burgers, platters).
Edit, then rebuild.

## Already live in the preview (from the Google Maps listing, the printed menu boards and Mchana's own posters)
- **Name and address:** MCHANA RESTAURANT, Lwandwe Street B1, Malamulele SP (Malamulele-B), Limpopo 0982. Plus code XPX3+9V. Map pin -23.0015738, 30.7047424. Google Place ID `ChIJJZX4sa-xxR4RB2ZbgyJoBck`.
- **Phones:** 072 582 6310 (listing and posters); 069 401 1730 (printed beside "Bookings" on the platter posters).
- **Rating:** 4.7 ★ from 113 Google reviews (Google Maps, 11 Dec 2026), with Read / Leave a review links.
- **Hours (Google Maps):** Mon–Sat 08:00–19:00, Sunday closed. They drive the live open/closed badge (Africa/Johannesburg time).
- **Kota menu board:** All-Star R50, The Game R50, To Maltown R55, & Malume R65, King R90, Bus R160.
- **Burger menu board:** Ka Malume R55, Super King R80.
- **Platter poster (each for 10):** Meat Platter R750, Itsy Bitsy R650, Wraps Platter R520.
- **Facilities:** outdoor seating, wheelchair-accessible entrance and parking (Google Maps attributes).
- **Social:** TikTok @mchana2_0982.
- **Photos and logo:** real photos from the Google Maps listing (uploaded by the owner and guests) in `public/images/`, and the real "-MCHANA- We love good food" logo.

## Please confirm / still needed from the owner
- [ ] **Confirm every price.** The boards were photographed on the listing and may be out of date. The **All-Star price is partly hidden by glare** in the photo (read as R50): check it. The kota board also lists extras we could not read in full.
- [ ] **Burger board items not listed.** The board also shows a **Bacon Burger** and a **Super Size** burger, but their prices are too small to read in the photo (they look like R65 and R140). Send the prices and we will add them.
- [ ] **Full menu.** The photos show wings and chips, toasted sandwiches, wraps, skewers, ice cream and slush, but we found no price board for them, so none are listed. Send a full menu or photos of the other boards, including drinks.
- [ ] **WhatsApp:** is 072 582 6310 active on WhatsApp? Every WhatsApp button, the order and the platter enquiry use it. Change `phoneWa` in `BUSINESS` if it should go elsewhere.
- [ ] **Removed until confirmed:** "open through load shedding" (it appeared in the first draft; one of Mchana's own posters says "WE ARE OPEN during load shedding 8:00am–7:00pm", but it may be old), "a second counter in Malamulele" (Restaurant Guru lists a second MCHANA RESTAURANT entry; it may just be a duplicate), and delivery (Google summaries mention it; the owner has not said so). Tell us what is true and we will add it back.
- [ ] **Chisa nyama, noodles, mogodu, pap and stew:** the first draft listed them with invented prices. They are not on the menu boards, so they were removed. Tell us if any are really sold.
- [ ] **Platter ordering:** lead time, deposit, delivery or collection, and whether other platter sizes exist.
- [ ] **Email address, Facebook page and Instagram:** none found. A Facebook page called "Mchana | Malamulele" exists but we could not confirm its address. Fill `email`, `facebook`, `instagram` in `BUSINESS` and add the links.
- [ ] **Custom domain:** `publicUrl` (`https://mchanarestuarant.grok.me`) in `src/lib/owner-content.ts` and `url` in `src/lib/og/site.json` are placeholders. Set them to the real preview or domain, then `npm run build` (this regenerates `robots.txt` and `sitemap.xml`). The `grok.me` host adds a `noindex` header that goes away on the owner's own domain.
- [ ] **Public-holiday hours:** Google notes that the Day of Reconciliation (16 Dec) may change hours. Confirm holiday trading and update `HOURS_NOTE`.
- [ ] **Owner-approved guest reviews:** add word-for-word quotes (with permission) to `ownerReviews`. Until then the site shows only the verified Google rating and links.
- [ ] **Photos:** originals of the photos in `public/images/` would be sharper. Check the owner is happy with the photos, including the "Mchana's Take Away" street sign (which carries a Herotel advert).
