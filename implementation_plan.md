# Museo della Civiltà Contadina di Montefoscoli — New Website

A complete rebuild of the existing WordPress site using a modern React stack (Vite). The result will be a visually stunning, fully bilingual (IT/EN), responsive static website that preserves all content from the original while delivering a premium user experience.

## User Review Required

> [!IMPORTANT]
> The new site will be a **static React app** (no backend/CMS). If you need to update content (events, news) in the future, it will require editing source files and rebuilding. Let me know if you prefer a headless CMS approach instead.

> [!NOTE]
> A **contact form** will be included that uses `mailto:` links (no server needed). If you want a fully functional form with email sending, a service like EmailJS or Formspree can be integrated — just let me know.

> [!NOTE]
> Gallery images will be placeholders or sourced from the existing website. If you can provide high-quality photos, they can replace them at any time.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | **React 18 + Vite** | Fast dev server, optimal bundle size |
| Routing | **React Router v6** | Client-side navigation |
| Styling | **Vanilla CSS + CSS Modules** | Full control, no utility-class clutter |
| i18n | **react-i18next** | Robust IT/EN language switching |
| Animations | **Framer Motion** | Premium micro-animations |
| Icons | **Lucide React** | Lightweight SVG icon set |
| Gallery | **yet-another-react-lightbox** | Filterable, accessible lightbox |
| Map | **React Leaflet** (OpenStreetMap) | Free, no API key required |
| Font | **Playfair Display + Inter** (Google Fonts) | Elegant serif + modern sans |

---

## Proposed Changes

### Project Bootstrap

#### [NEW] Project root at `d:/Projects/museo`

- Initialize Vite project with React template: `npx create-vite@latest . --template react`
- Install all dependencies listed above

---

### Project Structure

```
d:/Projects/museo/
├── public/
│   ├── images/          # galleries, hero photos
│   └── favicon.ico
├── src/
│   ├── assets/          # SVG logo, static assets
│   ├── components/      # Shared UI components
│   │   ├── Layout/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Layout.jsx
│   │   ├── Hero.jsx
│   │   ├── SectionTitle.jsx
│   │   ├── InfoCard.jsx
│   │   ├── Gallery/
│   │   │   ├── GalleryGrid.jsx
│   │   │   └── GalleryFilter.jsx
│   │   └── LanguageSwitch.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Museum.jsx       # Il Museo
│   │   ├── Around.jsx       # Museo e dintorni
│   │   ├── Gallery.jsx      # Galleria Fotografica
│   │   ├── Events.jsx       # Eventi
│   │   └── Contact.jsx      # Contatti
│   ├── i18n/
│   │   ├── index.js
│   │   ├── locales/
│   │   │   ├── it.json      # Italian strings
│   │   │   └── en.json      # English strings
│   ├── styles/
│   │   ├── global.css       # CSS variables, resets, typography
│   │   └── animations.css   # Keyframes
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

---

### Design System (`src/styles/global.css`)

- **Color palette**: Warm earthy tones — terracotta `#C4622D`, cream `#F5EFE0`, dark olive `#2C3322`, gold `#C9A84C`
- **Dark hero areas**: Near-black `#1A1A18` with warm overlay
- **Typography**: `Playfair Display` for headings, `Inter` for body
- **Motion**: Subtle fade-in-up on scroll via Framer Motion `useInView`
- **Responsive**: Mobile-first, breakpoints at 768px and 1200px

---

### Components

#### [NEW] `src/components/Layout/Header.jsx`
- Sticky transparent header that darkens on scroll
- Logo (SVG or PNG from original) + site name
- Nav links: Home | Il Museo | Museo e dintorni | Galleria | Eventi | Contatti
- `LanguageSwitch` (IT 🇮🇹 / EN 🇬🇧) dropdown
- Mobile hamburger menu with smooth slide-in drawer

#### [NEW] `src/components/Layout/Footer.jsx`
- Museum name, address: Via Andrea Vaccà 49, Montefoscoli - Palaia (PI)
- Email: museoccm@gmail.com | Tel: +39 320 0291217
- Facebook link: facebook.com/montefoscoli.comitatopromozioneculturale
- Partner logos: Rete Museale Valdera, Famiglie al Museo, Terre di Pisa
- Copyright

#### [NEW] `src/components/Hero.jsx`
- Full-screen hero with parallax background (Montefoscoli village photo)
- Animated title + subtitle
- CTA button: "Prenota la tua visita" → Contact page

---

### Pages

#### [NEW] `src/pages/Home.jsx`
Content sections:
1. **Hero** — panoramic photo of Montefoscoli, overlaid museum name + CTA
2. **Quick info strip** — Opening Hours | Free Admission | Free Guided Tours
3. **About preview** — short museum description + "Scopri di più" link
4. **3-card grid** — Orari di Apertura | Prenotazioni | Comitato
5. **Events teaser** — Latest 3 events with date + title
6. **Visitor Reviews** — 2 testimonials (from existing site)
7. **Map teaser** — Leaflet map embedded showing museum location

#### [NEW] `src/pages/Museum.jsx` — *Il Museo*
Content:
- Full history: founded April 16, 1996 in Palazzo Vaccà Berlinghieri cellars
- Expanded 2005 with Casa Museo Vaccà Berlinghieri
- Collection details: agricultural tools, wine/olive pressing, carpentry, blacksmith, laundry, carts
- Mezzadria (sharecropping) context — 18th to early 20th century
- The Vaccà Berlinghieri family political/social role
- Part of Rete Museale Valdera
- Educational programs for schools (PDF download link)

#### [NEW] `src/pages/Around.jsx` — *Museo e dintorni*
Content:
- Comitato di Promozione Culturale di Montefoscoli (volunteer association)
- Recurring events description:
  - *Un giorno da presepe* (Jan 6) — living nativity scene
  - *Festa della civiltà contadina* (last weekend June) — art, music, food
  - *Un natale da inventare* (December)
  - *Notti di luna piena* (monthly full moon walks to Temple of Minerva Medica)
  - *E poesia* — poetry evening
  - *Cene a tema* — themed dinners in the oil press room

#### [NEW] `src/pages/Gallery.jsx` — *Galleria Fotografica*
- Masonry/grid layout with category filter tabs (Tutte | Festa | Presepe | Notti | Museo)
- Clickable images open in lightbox (yet-another-react-lightbox)
- Images sourced from existing site's gallery (or provided by client)

#### [NEW] `src/pages/Events.jsx` — *Eventi*
Event list (cards with date, title, description):
- CONCORSO LETTERARIO 9° EDIZIONE (2026)
- Le Notti dell'Archeologia 2020
- UN GIORNO DA PRESEPE 2024
- MONTEFOSCOLIBRI'
- IL MUSEO SOTTO UN'ALTRA LUCE
- Terza FESTA DEI MUSEI
- PLENILUNIO
- Past editions of the Concorso Letterario (6°, 7°, 8°)

#### [NEW] `src/pages/Contact.jsx` — *Contatti / Info e prenotazioni*
- **Opening hours table**:
  - Summer (Sundays): 10:30–12:30 / 15:30–19:30
  - Winter (Sundays): 10:00–12:00 / 15:00–18.00
  - Mon–Sat: by reservation only
  - Last admission: 30 min before closing
- **Contact details**: Tel. +39 320 0291217 (Riccardo), Email: museoccm@gmail.com
- **Address**: Via Andrea Vaccà, 49 - Montefoscoli, Palaia (PI)
- **Schools section**: Educational proposals PDF download
- **Contact form**: Name, Email, Message, Phone (mailto: fallback)
- **Embedded Leaflet map** (OpenStreetMap, museum pin)

---

### Internationalisation (`src/i18n/`)

- All UI text stored in `it.json` and `en.json`
- Language detected from browser, persisted in localStorage
- Toggle in header switches all content instantly
- Routes stay the same for both languages (no `/en/` prefix needed)

---

## Verification Plan

### Automated (Dev Server)

```bash
# 1. Install dependencies
cd d:/Projects/museo
npm install

# 2. Start dev server
npm run dev
# App available at http://localhost:5173
```

### Browser-Based Testing (via browser subagent)
After `npm run dev` is running:
1. Visit `http://localhost:5173` — verify Home page renders with hero, info strip, cards, map
2. Click each nav link — verify all 6 pages load correctly
3. Click the IT/EN toggle — verify all text switches language
4. Resize to mobile (375px width) — verify hamburger menu and layouts
5. Test Contact page map loads (Leaflet tile loads)
6. Click gallery images — verify lightbox opens
7. Check footer links are correct

### Manual Verification (user)
1. Open `http://localhost:5173` in your browser after `npm run dev`
2. Verify all content matches the original website
3. Test on mobile device or browser dev tools mobile mode
4. Confirm the Facebook link and email link work correctly
