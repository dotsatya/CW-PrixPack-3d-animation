# PrixPack — 3D Scroll Journey & Prelaunch Experience

Scroll-driven 3D highway logistics experience and full prelaunch landing page for **PrixPack** (*By PrixTrip*), combining an interactive Three.js / GSAP ScrollTrigger truck-stop handoff journey with responsive editorial sections and custom SVG illustrations.

> **Prelaunch Scope:** PrixPack is currently in prelaunch (`Coming soon - not live yet`). This project showcases the interactive 3D corridor hero alongside the complete landing page sections without live booking or rate-calculation flows.

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, Cache Components)
- **UI & Language:** React `19.3.1`, TypeScript `^5`
- **3D & Scroll Animation:** `@react-three/fiber`, `@react-three/drei`, `three`, `gsap` + `@gsap/react` (`ScrollTrigger`), `motion`
- **Styling:** Tailwind CSS `4.3.3` with CSS design tokens (`app/globals.css`)
- **Typography:** `Bricolage Grotesque`, `Public Sans`, and `JetBrains Mono` via `next/font/google`
- **Components & Icons:** shadcn/ui (`@base-ui/react`), `pulsoicon-react`

## Key Features & Sections

- **Navigation (`components/Navbar.tsx`):** Sticky `1440px` header with `BrandMark`, primary anchors, `DriverOnboardingLink`, and mobile drawer.
- **Scroll-Driven 3D Truck Journey (`components/HowItWorksJourney.tsx` & `components/journey3d/`):**
  - Sticky full-viewport WebGL canvas over a `460vh` / `560vh` scroll runway driven by GSAP `ScrollTrigger` (`scrub: true`), with viewport `IntersectionObserver` pause and `prefers-reduced-motion` / WebGL error fallback (`public/images/highway-night.jpg` + 5-stage interactive stepper).
  - Synchronized `SynchronizedJourneyRig` (`JourneySceneCanvas.tsx`) driving a procedural Class-8 semi-truck (`SemiTruckModel.tsx`), parcel handoff (`DeliveryPackage.tsx`), and procedural night highway environment with Truck Stops A & B (`HighwayEnvironment.tsx`, `proceduralTextures.ts`, `journeyPath.ts`).
  - HUD delivery status milestone stepper (`Job Accepted` → `Travelling toward pickup` → `Picked Up` → `In Transit` → `Delivered`) that fades smoothly into the final hero overlay reveal.
- **How It Works (`components/HowItWorksSection.tsx` & `components/HowItWorksGraphic.tsx`):** Borderless 4-stage isometric relay SVG (`Drop off` → `Driver pickup` → `On the road` → `Final handoff`) paired with the 4-step list.
- **Why Drive (`components/WhyDriveSection.tsx` & `components/why-drive3d/WhyDriveGraphic.tsx`):** Driver value proposition paired with a borderless side-profile semi-truck & driver package-handoff SVG.
- **What's Coming (`components/WhatsComingSection.tsx`):** Sticky prelaunch highway gantry & parked semi-truck SVG paired with the 3 prelaunch milestones (balanced `md:col-span-2 lg:col-span-1` tablet layout).
- **FAQ (`components/FaqSection.tsx`):** Left front-view driver thinking (`?`) SVG paired with a clean borderless 8-item demo accordion (`CLIENT_FAQ_ITEMS`).
- **Footer (`components/Footer.tsx`) & Driver List (`app/driver-list/page.tsx`):** Aligned `1440px` closing CTA card, minimal footer, and configurable `/driver-list` onboarding placeholder route.
- **Responsive & SEO:** Mobile/tablet typography scales, safe-area insets, `min-h-[48px]` touch targets, OpenGraph & Twitter metadata, `Viewport` config, and JSON-LD structured data (`Organization`, `WebSite`, `Service`) in `app/page.tsx`.

## Project Structure

```text
app/
├── driver-list/page.tsx           # Prelaunch driver onboarding placeholder route
├── globals.css                    # Obsidian & signal-green tokens, animations, reduced-motion rules
├── layout.tsx                     # Root layout, Bricolage/Public Sans/JetBrains Mono fonts, SEO metadata
└── page.tsx                       # Landing page composition + JSON-LD structured data
components/
├── ui/
│   ├── accordion.tsx              # Base UI FAQ accordion
│   └── button.tsx                 # Base UI button primitive
├── BrandMark.tsx                  # PrixPack SVG emblem
├── DriverOnboardingLink.tsx       # Shared CTA wired to DRIVER_ONBOARDING_DESTINATION
├── FaqSection.tsx                 # #faq section with driver-thinking SVG + 8 demo FAQ items
├── Footer.tsx                     # Closing CTA banner + minimal PrixPack by PrixTrip footer
├── HowItWorksGraphic.tsx          # Borderless 4-step isometric relay SVG
├── HowItWorksJourney.tsx          # Sticky ScrollTrigger 3D hero runway + HUD + static fallback
├── HowItWorksSection.tsx          # #how-it-works-steps section
├── MotionProvider.tsx             # Global MotionConfig respecting reducedMotion="user"
├── Navbar.tsx                     # Sticky header + mobile navigation drawer
├── Reveal.tsx                     # Scroll reveal wrapper
├── WhatsComingSection.tsx         # #whats-coming section with prelaunch highway gantry SVG
├── WhyDriveSection.tsx            # #why-drive section
├── journey3d/
│   ├── DeliveryPackage.tsx        # Animated parcel pickup, transit & handoff mesh
│   ├── HighwayEnvironment.tsx     # Night highway spline, foliage, lamps, Truck Stops A & B
│   ├── JourneySceneCanvas.tsx     # R3F Canvas, lighting, Environment, SynchronizedJourneyRig
│   ├── SemiTruckModel.tsx         # Procedural tractor + 53ft trailer with animated cargo bay
│   ├── journeyPath.ts             # Catmull-Rom corridor spline, stage timing & camera keyframes
│   └── proceduralTextures.ts      # Canvas-generated asphalt, concrete & striping textures
└── why-drive3d/
    └── WhyDriveGraphic.tsx        # Borderless semi-truck & driver SVG with animated highway lane
lib/
├── prixpack-config.ts             # NAV_LINKS and DRIVER_ONBOARDING_DESTINATION
└── utils.ts                       # Class-name helper (cn)
public/
└── images/
    └── highway-night.jpg          # Night highway fallback photograph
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

- **Driver Onboarding (`lib/prixpack-config.ts`):** Update `DRIVER_ONBOARDING_DESTINATION` (`href: "/driver-list"` by default) to connect to the live PrixTrip onboarding URL (`isExternal: true`) or replace the placeholder form in [`app/driver-list/page.tsx`](app/driver-list/page.tsx).
- **FAQ Copy (`components/FaqSection.tsx`):** Replace `CLIENT_FAQ_ITEMS` with client-approved questions and answers before launch.
