# PrixPack — Complete Project Documentation

## 1. Project Overview

**PrixPack** (*"From anytime to anyplace"*) is a prelaunch web application for rush and after-hours package movement via verified truck drivers with truck-stop handoffs, built by the team behind **PrixTrip**.

The landing page combines:
- A scroll-driven **3D night highway corridor** illustrating the 5-stage parcel journey (`Job Accepted` → `Travelling toward pickup` → `Picked Up` → `In Transit` → `Delivered`).
- **Product & Driver Sections** (`How it works`, `Why drive with PrixPack`, `What's coming`, `FAQ`, and `Footer` CTA).
- **Prelaunch Configuration** centralized in `lib/prixpack-config.ts` so client-approved copy, onboarding URLs, and production domains can be updated in one place.

---

## 2. Tech Stack

| Layer | Technology | Version (from `package.json`) | Purpose |
| --- | --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | `16.5.1` | SSR/SSG, metadata routes, image & bundle optimization |
| UI Runtime | React / React DOM | `19.3.1` | Server & Client Components |
| Language | TypeScript | `^5` | Strict type safety |
| Styling | Tailwind CSS + `@tailwindcss/turbopack` | `4.3.3` | Utility-first styling, CSS custom properties, `@starting-style` |
| 3D Engine | Three.js + `@react-three/fiber` | `0.187.0` / `9.8.2` | Procedural 3D truck, highway, foliage, lighting & camera rig |
| UI Primitives | `@base-ui/react` | `^1.9.0` | Accessible accordion & button primitives |
| Icons | `pulsoicon-react` | `^6.2.1` | Animated/static UI icons |
| Fonts | `next/font/google` | Built-in | `Bricolage_Grotesque` (display) & `Public_Sans` (body) |

---

## 3. Project & Folder Structure

```text
app/
├── favicon.ico                    # Site favicon
├── globals.css                    # Theme tokens, CSS animations (.pp-reveal, .pp-lazy-section) & reduced-motion rules
├── layout.tsx                     # Root layout, Google Fonts, Metadata, Viewport, dark theme shell
├── manifest.ts                    # Web app manifest (/manifest.webmanifest)
├── page.tsx                       # Main landing page + linked JSON-LD structured data
├── robots.ts                      # Crawler directives (/robots.txt)
└── sitemap.ts                     # XML sitemap (/sitemap.xml)

components/
├── ui/
│   ├── accordion.tsx              # Base UI accordion wrapper
│   └── button.tsx                 # Base UI button primitive
├── BrandMark.tsx                  # PrixPack SVG emblem
├── DriverOnboardingLink.tsx       # Shared CTA wired to DRIVER_ONBOARDING_DESTINATION
├── FaqAccordion.tsx               # Client Base UI accordion for FAQ items
├── FaqSection.tsx                 # #faq section with driver-thinking SVG + CLIENT_FAQ_ITEMS
├── Footer.tsx                     # Closing CTA card + PrixPack by PrixTrip footer
├── HowItWorksGraphic.tsx          # 4-stage isometric relay SVG
├── HowItWorksJourney.tsx          # Scroll-driven 3D hero runway, Delivery Flow HUD & static fallback
├── HowItWorksSection.tsx          # #how-it-works-steps section
├── Icons.tsx                      # Client icon barrel (pulsoicon-react)
├── LazyFaqAccordion.tsx           # Deferred dynamic loader for FaqAccordion
├── Navbar.tsx                     # Sticky header + responsive mobile drawer
├── Reveal.tsx                     # Shared IntersectionObserver CSS reveal wrapper
├── WhatsComingSection.tsx         # #whats-coming section with prelaunch highway gantry SVG
├── WhyDriveSection.tsx            # #why-drive section
├── journey3d/
│   ├── DeliveryPackage.tsx        # Parcel pickup, transit & handoff animation
│   ├── HighwayEnvironment.tsx     # Night highway corridor, foliage, streetlights, Truck Stops A & B, characters
│   ├── JourneySceneCanvas.tsx     # R3F Canvas, demand loop, lighting, fog & SynchronizedJourneyRig
│   ├── SemiTruckModel.tsx         # Procedural tractor + 53ft trailer with animated cab & cargo doors
│   ├── geometryHelpers.ts         # BufferGeometry merge helper (buildMergedGeometry)
│   ├── journeyPath.ts             # Catmull-Rom corridor spline, stage timing & camera keyframes
│   ├── journeyStages.ts           # Pure-TS stage metadata shared with UI (zero Three.js imports)
│   └── proceduralTextures.ts      # Procedural canvas PBR textures & studio CubeTexture
└── why-drive3d/
    └── WhyDriveGraphic.tsx        # Side-profile semi-truck & driver package-handoff SVG

lib/
├── prixpack-config.ts             # SITE_URL, SITE_METADATA, NAV_LINKS & DRIVER_ONBOARDING_DESTINATION
└── utils.ts                       # Class-name merge helper (cn)

public/
└── images/
    └── highway-night.jpg          # Fallback & Open Graph image (1344x756)
```

---

## 4. Design System & Typography

### Colors & Surface Tokens (`app/globals.css`)
- **Background:** `#080A09` (`bg-background`)
- **Accent / Signal Green:** `#27d968` / signal-green tokens (`text-signal`, `text-signal-bright`, `bg-signal`)
- **Color Scheme:** Dark (`<html lang="en" className="... dark">`, `viewport.colorScheme: "dark"`)

### Typography (`app/layout.tsx`)
Only two font families are loaded across the site:
1. **`Bricolage_Grotesque`** (`--font-bricolage`, weights `500`, `600`, `700`) → `font-display` for `h1`–`h3` headings and triggers.
2. **`Public_Sans`** (`--font-public-sans`, weights `400`, `500`, `600`) → `font-sans` for body copy and navigation.

### Layout & Responsive Consistency
- All sections share a `max-w-[1440px]` centered container with consistent safe-area horizontal padding (`pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 lg:px-12`) and vertical section spacing (`py-12 sm:py-16 lg:py-22`).
- Tested across **Mobile (`390×844`)**, **Tablet (`768×1024`)**, **Laptop (`1280×800`)**, and **Desktop (`1440×900`)** with zero horizontal overflow.

---

## 5. 3D Corridor & Animation Architecture

### Scroll & Frame Loop (`components/HowItWorksJourney.tsx` & `JourneySceneCanvas.tsx`)
- **Passive Scroll + `requestAnimationFrame`:** Scroll progress (`0` → `1`) is tracked via passive `scroll` and `resize` listeners and smoothed via `rAF` without GSAP runtime overhead.
- **On-Demand Rendering:** `<Canvas frameloop={...}>` switches between `"demand"` when active in the viewport (`IntersectionObserver`) and `"never"` when off-screen, calling `invalidate()` only while scrolling, damping, or settling brake lights.
- **Static Fallback:** Users with `prefers-reduced-motion` or non-WebGL environments automatically receive a static hero with `public/images/highway-night.jpg` and an interactive 5-stage stepper.

### Performance & Visual Consistency (`components/journey3d/`)
- **Geometry Merging:** `buildMergedGeometry()` merges static truck, trailer, and Truck Stop station meshes per material to minimize WebGL draw calls.
- **Procedural PBR Textures & Lighting:** `proceduralTextures.ts` generates road, gravel, ground, concrete, and studio `CubeTexture` maps on `<canvas>` without runtime `PMREMGenerator` shader compilation.
- **Unified Truck & Scene Lighting:** Neutral studio reflections (`createStudioCubeTexture`), unified satin-charcoal `cabPaint` (`#2d3430`) and `trailerBody` (`#323a35`), balanced `hemisphereLight` / `directionalLight` fills, and a calibrated `HERO_KEY_LIGHT_POS` `pointLight` prevent directional color shifts and final-frame washout.

---

## 6. Landing Page Sections

1. **Navbar (`components/Navbar.tsx`):** Sticky backdrop-blurred header with `BrandMark`, desktop anchor links (`#how-it-works`, `#why-drive`, `#whats-coming`, `#faq`), CTA, and accessible mobile drawer.
2. **Hero / Journey (`components/HowItWorksJourney.tsx`):** Full-viewport 3D canvas, `"From Anytime To Any Place"` intro prompt, collapsible `Delivery Flow` HUD, and final hero reveal with value-prop strip.
3. **How It Works (`components/HowItWorksSection.tsx` & `HowItWorksGraphic.tsx`):** Server-rendered 4-step breakdown paired with a CSS-animated isometric relay SVG.
4. **Why Drive (`components/WhyDriveSection.tsx` & `why-drive3d/WhyDriveGraphic.tsx`):** Driver value points paired with a truck & driver handoff SVG.
5. **What's Coming (`components/WhatsComingSection.tsx`):** Prelaunch highway gantry graphic paired with 3 rollout milestones.
6. **FAQ (`components/FaqSection.tsx`, `LazyFaqAccordion.tsx`, `FaqAccordion.tsx`):** Server-rendered section shell with an `IntersectionObserver`-deferred Base UI accordion (`CLIENT_FAQ_ITEMS`).
7. **Footer (`components/Footer.tsx`):** Closing CTA banner, PrixTrip attribution, and footer navigation.

---

## 7. Technical SEO & Metadata

| Feature | Implementation | Location |
| --- | --- | --- |
| Base URL & Canonical | `SITE_URL` (`NEXT_PUBLIC_SITE_URL` / Vercel env / `http://localhost:3000`) + `alternates.canonical: "/"` | `lib/prixpack-config.ts`, `app/layout.tsx` |
| Title & Description | Root title (`PrixPack — From anytime to anyplace \| Prelaunch`) + `%s \| PrixPack` template | `app/layout.tsx` |
| Open Graph & Twitter | `summary_large_image` + `1344×756` JPEG (`/images/highway-night.jpg`) | `app/layout.tsx` |
| Robots Directives | `index: true, follow: true` + `app/robots.ts` (`allow: "/"`, `disallow: ["/api/"]`) | `app/layout.tsx`, `app/robots.ts` |
| Sitemap & Manifest | Static `/sitemap.xml` and `/manifest.webmanifest` | `app/sitemap.ts`, `app/manifest.ts` |
| Structured Data | Linked JSON-LD `@graph` (`Organization`, `WebSite`, `WebPage`, `Service`) with `\u003c` escaping | `app/page.tsx` |
| Security Headers | `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: origin-when-cross-origin` | `next.config.ts` |

---

## 8. Configuration & Client Launch Checklist

Before going live on the client's production domain:

1. **Set `NEXT_PUBLIC_SITE_URL`:**
   Add `NEXT_PUBLIC_SITE_URL=https://your-live-domain.com` in your hosting environment variables so canonical links, `robots.txt`, `sitemap.xml`, Open Graph URLs, and JSON-LD point to the production domain.
2. **Update Driver Onboarding Destination (`lib/prixpack-config.ts`):**
   Update `DRIVER_ONBOARDING_DESTINATION` (`href` and `isExternal: true`) once the live PrixTrip onboarding URL is confirmed.
3. **Replace Prelaunch FAQ Copy (`components/FaqSection.tsx`):**
   Replace the 8 placeholder items in `CLIENT_FAQ_ITEMS` with client-approved questions and answers.

---

## 9. Development & Verification Commands

```bash
# Install dependencies
npm install

# Run local development server (http://localhost:3000)
npm run dev

# Generate Next.js route types & run TypeScript check
npx next typegen && npx tsc --noEmit

# Run ESLint
npm run lint

# Build & run production server locally
npm run build
npm run start
```

---

## 10. Deployment Notes

- `next.config.ts` enables `cacheComponents: true`, `partialPrefetching: true`, `optimizePackageImports: ["pulsoicon-react", "@base-ui/react"]`, and AVIF/WebP image formats.
- All production routes (`/`, `/_not-found`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`) prerender as static content during `npm run build`.
- Ensure `npm run build` completes before starting `npm run start` so `.next/static/chunks/` matches the served HTML.
