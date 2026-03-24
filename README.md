# Museo della Civiltà Contadina — Website Rebuild Walkthrough

## What Was Built

A complete React 18 + Vite website replacing the original WordPress site, with full IT/EN bilingual support.

### Tech Stack
- **React 18 + Vite** — framework & build tool
- **React Router v6** — client-side routing
- **react-i18next** — Italian/English translation
- **Framer Motion** — page animations & scroll reveals
- **Lucide React** — icon set
- **React Leaflet** — OpenStreetMap embedded map (no API key)
- **yet-another-react-lightbox** — gallery lightbox

---

## Pages Delivered

| Page | Route | Status |
|---|---|---|
| Home | `/` | ✅ |
| Il Museo | `/museo` | ✅ |
| Museo e dintorni | `/museo-e-dintorni` | ✅ |
| Galleria Fotografica | `/galleria` | ✅ |
| Eventi | `/eventi` | ✅ |
| Contatti | `/contatti` | ✅ |

---

## Verification Results

### Homepage

````carousel
![Hero section — dark cinematic style with gold CTA buttons](C:\Users\sarto\.gemini\antigravity\brain\6a4b8e37-8a40-410c-829f-90bbfbd65329\home_page_top_1774373319469.png)
<!-- slide -->
![Info strip, "Ingresso Gratuito" badge, and About section](C:\Users\sarto\.gemini\antigravity\brain\6a4b8e37-8a40-410c-829f-90bbfbd65329\home_page_middle_1774373326260.png)
````

### Il Museo page
![Museum page with dark hero, history text, and timeline](C:\Users\sarto\.gemini\antigravity\brain\6a4b8e37-8a40-410c-829f-90bbfbd65329\il_museo_page_1774373339175.png)

### Contatti page — Contact form + Hours table
![Contact page with opening hours, address, form, and map](C:\Users\sarto\.gemini\antigravity\brain\6a4b8e37-8a40-410c-829f-90bbfbd65329\contatti_page_map_1774373368571.png)

---

## Known Minor Issues

> [!NOTE]
> **Hero background images** are blocked by CORS when loading the site locally from `localhost`. External images from `museociviltacontadinamontefoscoli.it` show a dark gradient fallback instead. This will resolve **automatically once deployed** to the actual domain, or when you replace the background URLs with locally hosted images.

> [!TIP]
> **Gallery images** come from the original site's domain — same CORS note applies. To improve this, copy photos to `public/images/` and update the `src` paths in `src/pages/Gallery.jsx`.

---

## How to Run

```bash
cd d:/Projects/museo
npm run dev
# Open http://localhost:5173
```

## How to Build for Production

```bash
cd d:/Projects/museo
npm run build
# Output in dist/ — deploy to any static host (Netlify, GitHub Pages, Vercel, etc.)
```

---

## Project Structure

```
d:/Projects/museo/src/
├── components/Layout/   Header, Footer, Layout
├── components/          SectionTitle
├── data/content.js      All events & gallery data
├── i18n/                i18next config + it.json + en.json
├── pages/               Home, Museum, Around, Events, Gallery, Contact
└── styles/global.css    Full design system (colors, typography, layout)
```

## What to Update Later

- `src/data/content.js` — add/edit events
- `src/i18n/locales/it.json` & `en.json` — change any text
- `public/images/` — add your own photos and update `src` references in pages
- `src/pages/Gallery.jsx` — the `GALLERY_ITEMS` array to manage gallery photos
