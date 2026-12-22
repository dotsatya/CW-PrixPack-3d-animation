# PrixPack — 3D Scroll Journey & Prelaunch Experience

Scroll-driven 3D highway logistics experience, prelaunch landing page, and 2-step driver onboarding flow for **PrixPack** (*By PrixTrip*), built with Next.js App Router, Three.js / React Three Fiber, and Tailwind CSS v4.

> **Prelaunch Scope:** PrixPack is currently in prelaunch (`Coming soon - not live yet`). This project showcases the interactive 3D corridor hero, responsive landing page sections, and the `/join-driver-list` onboarding form without live booking or rate-calculation APIs.

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, Cache Components)
- **UI & Language:** React `19.3.1`, TypeScript `^5`
- **3D & Motion:** `@react-three/fiber`, `three`, passive `scroll` / `rAF` interpolation, CSS keyframe & `IntersectionObserver` reveals
- **Styling:** Tailwind CSS `4.3.3` with CSS design tokens (`app/globals.css`)
- **Typography:** `Bricolage Grotesque` (display) & `Public Sans` (body) via `next/font/google`
- **Components & Icons:** `@base-ui/react`, `pulsoicon-react`

## Key Features & Pages

### Landing Page (`/`)
- **Shared Layout (`app/layout.tsx`):** Persistent `Navbar` (`components/home/Navbar.tsx`) and `Footer` (`components/home/Footer.tsx`) across all routes, with `suppressHydrationWarning` on `<html>` / `<body>`.
- **Scroll-Driven 3D Truck Journey (`components/home/HowItWorksJourney.tsx` & `components/home/journey3d/`):**
  - Sticky full-viewport WebGL canvas over a `460vh` / `560vh` scroll runway driven by passive `scroll` / `rAF` interpolation, `IntersectionObserver` pause, demand rendering, and `prefers-reduced-motion` / WebGL fallback (`public/images/highway-night.jpg` + 5-stage interactive stepper).
  - Synchronized `SynchronizedJourneyRig` (`JourneySceneCanvas.tsx`) driving a procedural Class-8 semi-truck (`SemiTruckModel.tsx`), parcel handoff (`DeliveryPackage.tsx`), and procedural night highway environment with Truck Stops A & B (`HighwayEnvironment.tsx`, `proceduralTextures.ts`, `journeyPath.ts`).
  - Collapsible `Delivery flow` milestone stepper (`Job accepted` → `Travelling toward pickup` → `Picked up` → `In transit` → `Delivered`) that fades smoothly into the final hero overlay reveal.
- **How It Works (`components/home/HowItWorksSection.tsx` & `HowItWorksGraphic.tsx`):** Borderless 4-stage isometric relay SVG paired with the 4-step list.
- **Why Drive (`components/home/WhyDriveSection.tsx` & `why-drive3d/WhyDriveGraphic.tsx`):** Driver value proposition paired with a borderless side-profile semi-truck & driver package-handoff SVG.
- **What's Coming (`components/home/WhatsComingSection.tsx`):** Sticky prelaunch highway gantry & parked semi-truck SVG paired with 3 prelaunch milestones.
- **FAQ (`components/home/FaqSection.tsx`, `FaqAccordion.tsx`, `LazyFaqAccordion.tsx`):** Front-view driver thinking (`?`) SVG paired with a lazy-loaded borderless 8-item demo accordion (`CLIENT_FAQ_ITEMS`).
- **Closing CTA (`app/page.tsx`):** Aligned `1440px` closing CTA card wired to `/join-driver-list`.

### Driver Onboarding (`/join-driver-list`)
- **Step-Aware Layout (`components/join-driver-list/JoinDriverLayout.tsx` & `JoinDriverGraphic.tsx`):** Synchronized intro copy, clean night truck-stop corridor card (`public/images/driver-corridor.jpg`) with HUD framing corners and pulsing status pill, and 3-card value strip (`On-route`, `After-hours`, `Truck stops`).
- **2-Step Form (`components/join-driver-list/DriverOnboardingForm.tsx`):**
  - Clean `1` ─── `2` step indicator with smooth CSS step transitions.
  - **Step 1 — Personal details (`ProfileFields.tsx`):** Centered mobile photo upload (`JPG`/`PNG`, min `300 × 300 px`) with live preview & dynamic helper copy (`Click photo to upload` / `Click photo to update`), First name, Last name, Username, Date of birth, grouped mobile Gender options, City, and State.
  - **Step 2 — Driving details (`RouteFields.tsx`):** Grouped mobile Driver category (`OTR driver`, `Regional driver`, `Local driver`), Type of driver dropdown (`Dry Van`, `Reefer`, `Flatbed`, `Conestoga`, `Tanker`, `Hot Shot`, `Box Truck`, `Stinger`, `Other`), Avg miles / day, Avg miles / week, and Usual routes.
  - **Separated Validation (`lib/driver-onboarding-validation.ts`):** Per-field inline red error messages shown directly beneath each invalid input, clearing automatically on edit.
  - **Confirmation Screen:** Clean `Application submitted` success state with `Submit another response`.

### Responsive, Consistency & SEO
- Consistent **sentence case** across headings, labels, CTAs, and stage titles.
- Mobile/tablet typography scales, safe-area insets, compact smartphone controls, and zero horizontal overflow across `375×667`, `390×844`, `768×1024`, `1280×800`, and `1440×900`.
- Full technical SEO: canonical URLs (`NEXT_PUBLIC_SITE_URL`), unique page titles & descriptions, Open Graph & Twitter cards on both `/` and `/join-driver-list`, `robots.txt` (`allow: "/"`, `disallow: ["/api/"]`), `sitemap.xml` (`/` & `/join-driver-list`), `manifest.webmanifest`, linked JSON-LD `@graph` (`Organization`, `WebSite`, `WebPage`, `Service`, `BreadcrumbList`), and security headers in `next.config.ts`.

## Project Structure

```text
app/
├── globals.css                    # Obsidian & signal-green tokens, animations, reduced-motion rules
├── join-driver-list/
│   └── page.tsx                   # /join-driver-list page + SEO metadata & BreadcrumbList JSON-LD
├── layout.tsx                     # Root layout, Bricolage/Public Sans fonts, Navbar, Footer & metadata
├── manifest.ts                    # Web app manifest (/manifest.webmanifest)
├── page.tsx                       # Landing page composition, closing CTA & JSON-LD structured data
├── robots.ts                      # Crawler rules (/robots.txt)
└── sitemap.ts                     # XML sitemap (/sitemap.xml)
components/
├── home/
│   ├── journey3d/
│   │   ├── DeliveryPackage.tsx    # Animated parcel pickup, transit & handoff mesh
│   │   ├── HighwayEnvironment.tsx # Night highway spline, foliage, lamps, Truck Stops A & B
│   │   ├── JourneySceneCanvas.tsx # R3F Canvas, demand loop, lighting, SynchronizedJourneyRig
│   │   ├── SemiTruckModel.tsx     # Procedural tractor + 53ft trailer with animated cargo bay
│   │   ├── geometryHelpers.ts     # Shared BufferGeometry merge helpers
│   │   ├── journeyPath.ts         # Catmull-Rom corridor spline, stage timing & camera keyframes
│   │   ├── journeyStages.ts       # Pure-TS stage metadata shared with UI
│   │   └── proceduralTextures.ts  # Canvas-generated asphalt, concrete, striping & studio cube textures
│   ├── why-drive3d/
│   │   └── WhyDriveGraphic.tsx    # Borderless semi-truck & driver SVG with animated highway lane
│   ├── FaqAccordion.tsx           # Client Base UI accordion for FAQ items
│   ├── FaqSection.tsx             # #faq section with driver-thinking SVG + 8 demo FAQ items
│   ├── Footer.tsx                 # Minimal PrixPack by PrixTrip footer
│   ├── HowItWorksGraphic.tsx      # Borderless 4-step isometric relay SVG
│   ├── HowItWorksJourney.tsx      # Sticky scroll-driven 3D hero runway + HUD + static fallback
│   ├── HowItWorksSection.tsx      # #how-it-works-steps section
│   ├── LazyFaqAccordion.tsx       # Deferred client loader for FaqAccordion
│   ├── Navbar.tsx                 # Sticky header + mobile navigation drawer
│   ├── WhatsComingSection.tsx     # #whats-coming section with prelaunch highway gantry SVG
│   └── WhyDriveSection.tsx        # #why-drive section
├── join-driver-list/
│   ├── DriverOnboardingForm.tsx   # 2-step onboarding form shell, step indicator & success state
│   ├── JoinDriverGraphic.tsx      # Truck-stop corridor photo card, HUD frame & value strip
│   ├── JoinDriverLayout.tsx       # Step-aware two-column layout synchronizing graphic & form
│   ├── ProfileFields.tsx          # Step 1: Personal details + photo upload
│   ├── RouteFields.tsx            # Step 2: Driving details + driver type dropdown
│   └── formStyles.ts              # Shared form input, label & inline error classes
├── ui/
│   ├── accordion.tsx              # Base UI FAQ accordion primitive
│   └── button.tsx                 # Base UI button primitive
├── BrandMark.tsx                  # PrixPack SVG emblem
├── DriverOnboardingLink.tsx       # Shared CTA wired to DRIVER_ONBOARDING_DESTINATION
├── Icons.tsx                      # Client icon barrel (pulsoicon-react)
└── Reveal.tsx                     # Shared IntersectionObserver CSS reveal wrapper
lib/
├── driver-onboarding-validation.ts # Form types, option constants, validators & payload builder
├── prixpack-config.ts              # SITE_URL, SITE_METADATA, NAV_LINKS & DRIVER_ONBOARDING_DESTINATION
└── utils.ts                        # Class-name helper (cn)
public/
└── images/
    ├── driver-corridor.jpg         # Night truck-stop corridor photo for /join-driver-list
    └── highway-night.jpg           # Night highway fallback & OG photograph (1344×756)
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (`eslint-config-next`) |
| `npx tsc --noEmit` | Run TypeScript type checking |

## Configuration

- **Site URL (`NEXT_PUBLIC_SITE_URL`):** Set `NEXT_PUBLIC_SITE_URL` to your live production domain (e.g. `https://your-domain.com`) so canonical tags, `sitemap.xml`, `robots.txt`, and Open Graph URLs resolve accurately (auto-detects Vercel deployment URLs when hosted on Vercel, and defaults to `http://localhost:3000` locally).
- **Driver Onboarding (`lib/prixpack-config.ts`):** `DRIVER_ONBOARDING_DESTINATION` currently routes internally to `/join-driver-list`. Update `href` and set `isExternal: true` to link directly to an external onboarding URL once confirmed.
- **Onboarding Submission (`components/join-driver-list/DriverOnboardingForm.tsx`):** Wire `buildOnboardingPayload(form, photoFile)` to your backend API endpoint to persist responses into the separate PrixTrip database table.
- **FAQ Copy (`components/home/FaqSection.tsx`):** Replace `CLIENT_FAQ_ITEMS` with client-approved questions and answers before launch.

## Documentation

- [DOCS.md](DOCS.md) — Complete technical & prelaunch project documentation.
- [ANIMATION_BUILD_GUIDE.md](ANIMATION_BUILD_GUIDE.md) — R&D log, 3D scroll architecture, and replication guide.
