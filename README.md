# Mchana Restaurant

Website for Mchana Restaurant, Lwandwe Street B1, Malamulele, Limpopo.

Kotas, burgers and platters for 10, with WhatsApp orders and platter enquiries.
Open Monday to Saturday, 08:00–19:00 (Google Maps).

Business details and links live in `src/lib/owner-content.ts`, the menu in
`src/data/menu.ts`. See `OWNER_CONTENT_CHECKLIST.md` for what still needs the
owner's confirmation.

```bash
npm install
npm run dev
```

Dev server: http://127.0.0.1:8080

`npm run build` also regenerates `public/robots.txt` and `public/sitemap.xml`
from `url` in `src/lib/og/site.json`. The "Created with Grok" banner is off by
default; set `VITE_GROK_EXTENSIONS=1` to turn it on.
